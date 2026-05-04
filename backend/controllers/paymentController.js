import Razorpay from "razorpay";
import Order from "../models/orderModel.js";
import Restaurant from "../models/restaurantModel.js";
import User from "../models/userModel.js";
import Coupon from "../models/couponModel.js";
import dotenv from "dotenv";
import sendEmail from "../utils/sendEmail.js";
import {
  getOrderConfirmationTemplate,
  getAdminOrderAlertTemplate,
  getRestaurantOrderAlertTemplate,
} from "../utils/emailTemplates.js";
import {
  initializeTransaction,
  verifyTransaction,
} from "../services/chapaService.js";

dotenv.config();

// Initialize Razorpay Instance
const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// @desc    Get Razorpay Key for Frontend
export const getRazorpayKey = (req, res) => {
  res.status(200).json({ key: process.env.RAZORPAY_KEY_ID });
};

// @desc    Create Razorpay Order (Step 1)
export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    const instance = getRazorpayInstance();

    const options = {
      amount: Math.round(Number(amount) * 100), // Convert to Paisa
      currency: "ETB",
      receipt: `swad_rcpt_${Date.now()}`,
    };

    const order = await instance.orders.create(options);
    res.status(201).json({ success: true, order });
  } catch (error) {
    console.error("Razorpay Initiation Error:", error);
    res
      .status(500)
      .json({
        success: false,
        message: "Handshake with Payment Gateway failed.",
      });
  }
};

// @desc    Verify Payment & Execute Business Logic (Step 2)
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, orderId } = req.body;
    const instance = getRazorpayInstance();

    // 1. Verify payment status directly via Razorpay API for security
    const payment = await instance.payments.fetch(razorpay_payment_id);

    if (payment.status === "captured" || payment.status === "authorized") {
      const order = await Order.findById(orderId).populate(
        "user",
        "name email"
      );

      if (!order) return res.status(404).json({ message: "Order not found" });

      // 2. Mark as Paid
      order.isPaid = true;
      order.paidAt = Date.now();
      order.paymentResult = {
        id: payment.id,
        status: payment.status,
        update_time: payment.created_at,
        email_address: payment.email || order.user.email,
      };

      const updatedOrder = await order.save();

      // 3. 🎫 Coupon Protocol: Mark as used
      if (order.couponCode) {
        await Coupon.findOneAndUpdate(
          { code: order.couponCode.toUpperCase() },
          { $addToSet: { usedBy: order.user._id } }
        );
      }

      // 4. 🔔 Real-time Socket: Notify Restaurant immediately
      if (req.io && order.orderItems.length > 0) {
        const restaurantId = order.orderItems[0].restaurant;
        const restaurantDoc = await Restaurant.findById(restaurantId);
        if (restaurantDoc?.owner) {
          req.io
            .to(restaurantDoc.owner.toString())
            .emit("orderUpdated", updatedOrder);
          req.io.to(orderId).emit("orderUpdated", updatedOrder);
        }
      }

      // 5. 📧 Email Dispatch (Non-blocking)
      try {
        // User Receipt
        sendEmail({
          email: order.user.email,
          subject: `MaedUS: Payment Received! ✅ Order #${order._id
            .toString()
            .slice(-6)}`,
          html: getOrderConfirmationTemplate(updatedOrder, true),
        });

        // Admin Alert
        User.findOne({ role: "admin" }).then((admin) => {
          if (admin)
            sendEmail({
              email: admin.email,
              subject: `💰 Revenue Alert: Order #${order._id
                .toString()
                .slice(-6)}`,
              html: getAdminOrderAlertTemplate(updatedOrder),
            });
        });

        // Restaurant Notification
        const restaurantId = order.orderItems[0].restaurant;
        Restaurant.findById(restaurantId)
          .populate("owner")
          .then((restro) => {
            if (
              restro?.owner?.email &&
              !restro.owner.email.includes("@dummy")
            ) {
              sendEmail({
                email: restro.owner.email,
                subject: `💰 New Paid Order for ${restro.name}`,
                html: getRestaurantOrderAlertTemplate(
                  updatedOrder,
                  restro.name
                ),
              });
            }
          });
      } catch (err) {
        console.error("Alert System Delay:", err.message);
      }

      res.status(200).json({
        success: true,
        message: "Payment Authorized",
        order: updatedOrder,
      });
    } else {
      res
        .status(400)
        .json({ success: false, message: "Payment Verification Failed" });
    }
  } catch (error) {
    console.error("Verification Critical Error:", error);
    res
      .status(500)
      .json({ success: false, message: "System failure during verification" });
  }
};

// ============================================================
// 💳 CHAPA PAYMENT PROTOCOLS (Ethiopian Payment Gateway)
// ============================================================

// @desc    Get Chapa Public Key for Frontend (if needed for popup integration)
export const getChapaKey = (req, res) => {
  res.status(200).json({ key: process.env.CHAPA_PUBLIC_KEY });
};

// @desc    Initialize Chapa Transaction & Get Checkout URL
export const createChapaOrder = async (req, res) => {
  try {
    const { amount, orderId, firstName, lastName, email, phone, description } = req.body;

    // Generate unique transaction reference
    const txRef = `SWAD-${orderId}-${Date.now()}`;

    // Build callback and return URLs (adjust FRONTEND_URL in .env)
    const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const callbackUrl = `${baseUrl}/api/chapa/callback`;
    const returnUrl = `${baseUrl}/order/${orderId}`;

    const { checkoutUrl } = await initializeTransaction({
      firstName,
      lastName,
      email,
      phoneNumber: phone,
      amount: String(amount),
      txRef,
      callbackUrl,
      returnUrl,
      description: description || "Order payment",
    });

    // Store tx_ref on the order so we can verify later
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    order.paymentResult = {
      id: txRef,
      status: "pending",
      provider: "chapa",
    };
    await order.save();

    res.status(200).json({
      success: true,
      checkoutUrl,
      txRef,
    });
  } catch (error) {
    console.error("[Chapa] Initiation Error:", error);
    res.status(500).json({
      success: false,
      message: "Handshake with Chapa payment gateway failed.",
    });
  }
};

// @desc    Verify Chapa Payment after redirect/callback
export const verifyChapaPayment = async (req, res) => {
  try {
    const { txRef, orderId } = req.body;

    // 1. Verify with Chapa API
    const { success, data } = await verifyTransaction(txRef);

    if (!success) {
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    // 2. Get order and mark as paid (idempotent — skip if already paid)
    const order = await Order.findById(orderId).populate("user", "name email");
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.isPaid) {
      return res.status(200).json({
        success: true,
        message: "Order already paid",
        order,
      });
    }

    // 3. Mark as Paid
    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentResult = {
      id: data.reference || txRef,
      status: "successful",
      provider: "chapa",
      update_time: data.created_at,
      email_address: data.email || order.user.email,
    };

    const updatedOrder = await order.save();

    // 4. Coupon Protocol: Mark as used
    if (order.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: order.couponCode.toUpperCase() },
        { $addToSet: { usedBy: order.user._id } }
      );
    }

    // 5. Real-time Socket: Notify Restaurant
    if (req.io && order.orderItems.length > 0) {
      const restaurantId = order.orderItems[0].restaurant;
      const restaurantDoc = await Restaurant.findById(restaurantId);
      if (restaurantDoc?.owner) {
        req.io.to(restaurantDoc.owner.toString()).emit("orderUpdated", updatedOrder);
        req.io.to(orderId).emit("orderUpdated", updatedOrder);
      }
    }

    // 6. Email Dispatch (Non-blocking)
    try {
      sendEmail({
        email: order.user.email,
        subject: `MaedUS: Payment Received! ✅ Order #${order._id.toString().slice(-6)}`,
        html: getOrderConfirmationTemplate(updatedOrder, true),
      });

      User.findOne({ role: "admin" }).then((admin) => {
        if (admin)
          sendEmail({
            email: admin.email,
            subject: `💰 Revenue Alert: Order #${order._id.toString().slice(-6)}`,
            html: getAdminOrderAlertTemplate(updatedOrder),
          });
      });

      const restaurantId = order.orderItems[0].restaurant;
      Restaurant.findById(restaurantId)
        .populate("owner")
        .then((restro) => {
          if (restro?.owner?.email && !restro.owner.email.includes("@dummy")) {
            sendEmail({
              email: restro.owner.email,
              subject: `💰 New Paid Order for ${restro.name}`,
              html: getRestaurantOrderAlertTemplate(updatedOrder, restro.name),
            });
          }
        });
    } catch (err) {
      console.error("Alert System Delay:", err.message);
    }

    res.status(200).json({
      success: true,
      message: "Payment confirmed via Chapa",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("[Chapa] Verification Error:", error);
    res.status(500).json({ success: false, message: "System failure during verification" });
  }
};

// @desc    Chapa Webhook Handler (async payment confirmations)
export const chapaWebhook = async (req, res) => {
  try {
    const { event, data } = req.body;

    // Only handle successful payment events
    if (event !== "payment.completed" && event !== "transaction.completed") {
      return res.status(200).json({ received: true });
    }

    const txRef = data.tx_ref || data.reference;
    if (!txRef) return res.status(400).json({ received: false, message: "Missing tx_ref" });

    // Extract orderId from tx_ref (format: SWAD-<orderId>-<timestamp>)
    const parts = txRef.split("-");
    if (parts.length < 2) return res.status(200).json({ received: true });
    const orderId = parts[1];

    // Idempotent: check if already paid
    const order = await Order.findById(orderId);
    if (!order) return res.status(200).json({ received: true });
    if (order.isPaid) return res.status(200).json({ received: true });

    // Verify with Chapa API before marking paid
    const { success } = await verifyTransaction(txRef);
    if (!success) return res.status(200).json({ received: true, note: "Verification failed" });

    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentResult = {
      id: data.reference || txRef,
      status: "successful",
      provider: "chapa",
      update_time: data.created_at,
      email_address: data.email,
    };
    await order.save();

    // Notify via socket if server available
    if (req.io && order.orderItems.length > 0) {
      const restaurantId = order.orderItems[0].restaurant;
      const restaurantDoc = await Restaurant.findById(restaurantId);
      if (restaurantDoc?.owner) {
        req.io.to(restaurantDoc.owner.toString()).emit("orderUpdated", order);
        req.io.to(orderId.toString()).emit("orderUpdated", order);
      }
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("[Chapa] Webhook Error:", error);
    res.status(500).json({ received: false, message: error.message });
  }
};
