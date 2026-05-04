import Razorpay from "razorpay";
import Order from "../models/orderModel.js";
import Payment from "../models/paymentModel.js";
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

// ============================================================
// 💳 CHAPA PAYMENT PROTOCOLS (Ethiopian Payment Gateway)
// ============================================================

// @desc    Get Chapa Public Key for Frontend (popup integration)
export const getChapaKey = (req, res) => {
  res.status(200).json({ key: process.env.CHAPA_PUBLIC_KEY });
};

// @desc    Initialize Chapa Transaction & Get Checkout URL
// POST /api/v1/payment/chapa/initialize
export const createChapaOrder = async (req, res) => {
  try {
    const { amount, orderId, firstName, lastName, email, phone, description } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    const { checkoutUrl, txRef } = await initializeTransaction({
      firstName,
      lastName,
      email,
      phoneNumber: phone,
      amount: String(amount),
      description: description || `SwadKart Order #${order._id.toString().slice(-6)}`,
     });

     // Save pending payment record
    await Payment.create({
      orderId: order._id,
      userId: req.user._id,
      tx_ref: txRef,
      amount: Number(amount),
      currency: "ETB",
      status: "pending",
      });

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

// @desc    Verify Chapa Payment by tx_ref (GET — used by frontend verify page)
// GET /api/v1/payment/chapa/verify/:tx_ref
export const verifyChapaPayment = async (req, res) => {
  try {
    const { tx_ref } = req.params;

     // Call Chapa verify endpoint
    const { success, status, data } = await verifyTransaction(tx_ref);

     // Update Payment doc
    const payment = await Payment.findOneAndUpdate(
       { tx_ref },
       {
        status: status === "success" ? "success" : "failed",
        chapa_ref_id: data.reference || null,
         },
       { new: true }
      );

    if (!payment) {
      return res.status(404).json({ success: false, error: "Transaction not found" });
      }

     // If paid — update Order status
    if (status === "success") {
      const order = await Order.findById(payment.orderId).populate("user", "name email");

      if (order && !order.isPaid) {
        order.isPaid = true;
        order.paidAt = Date.now();
        order.paymentResult = {
          id: data.reference || tx_ref,
          status: "successful",
          provider: "chapa",
          update_time: data.created_at,
          email_address: data.email || order.user?.email,
          };
        await order.save();

         // Coupon Protocol: Mark as used
        if (order.couponCode) {
          await Coupon.findOneAndUpdate(
              { code: order.couponCode.toUpperCase() },
              { $addToSet: { usedBy: order.user._id } }
             );
            }

         // Real-time Socket: Notify Restaurant
        if (req.io && order.orderItems.length > 0) {
          const restaurantId = order.orderItems[0].restaurant;
          const restaurantDoc = await Restaurant.findById(restaurantId);
          if (restaurantDoc?.owner) {
            req.io.to(restaurantDoc.owner.toString()).emit("orderUpdated", order);
            req.io.to(order._id.toString()).emit("orderUpdated", order);
             }
            }

         // Email Dispatch (Non-blocking)
        try {
          sendEmail({
            email: order.user?.email,
            subject: `MaedUS: Payment Received! ✅ Order #${order._id.toString().slice(-6)}`,
            html: getOrderConfirmationTemplate(order, true),
             });

          User.findOne({ role: "admin" }).then((admin) => {
            if (admin)
              sendEmail({
                email: admin.email,
                subject: `💰 Revenue Alert: Order #${order._id.toString().slice(-6)}`,
                html: getAdminOrderAlertTemplate(order),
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
                  html: getRestaurantOrderAlertTemplate(order, restro.name),
                   });
                  }
                });
           } catch (err) {
          console.error("Alert System Delay:", err.message);
          }
        }
       }

    res.json({ success: true, status, payment });
    } catch (error) {
    console.error("[Chapa] Verification Error:", error);
    res.status(500).json({ success: false, message: "System failure during verification" });
    }
};

// @desc    Chapa Callback (Chapa sends GET with query params after payment)
// GET /api/v1/payment/chapa/callback?trx_ref=...&ref_id=...&status=...
export const chapaCallback = async (req, res) => {
  try {
    const { trx_ref, ref_id, status } = req.query; // Chapa sends as GET query params

    if (status === "success") {
      await Payment.findOneAndUpdate(
          { tx_ref: trx_ref },
          { status: "success", chapa_ref_id: ref_id },
          { new: true }
         );

       // Update order as well
      const payment = await Payment.findOne({ tx_ref: trx_ref });
      if (payment) {
        const order = await Order.findById(payment.orderId);
        if (order && !order.isPaid) {
          order.isPaid = true;
          order.paidAt = Date.now();
          order.paymentResult = {
            id: ref_id || trx_ref,
            status: "successful",
            provider: "chapa",
             };
          await order.save();
          }
        }
       }

    res.status(200).send("OK"); // Always respond 200 to Chapa
    } catch (error) {
    console.error("[Chapa] Callback Error:", error);
    res.status(200).send("OK"); // Still 200 to prevent retries on our error
    }
};

// @desc    Chapa Webhook Handler (POST — async payment confirmations)
// POST /api/v1/payment/chapa/webhook
export const chapaWebhook = async (req, res) => {
  try {
    const { event, data } = req.body;

     // Only handle successful payment events
    if (event !== "payment.completed" && event !== "transaction.completed") {
      return res.status(200).json({ received: true });
      }

    const txRef = data.tx_ref || data.reference;
    if (!txRef) return res.status(200).json({ received: true });

     // Idempotent: check if already processed
    const existing = await Payment.findOne({ tx_ref: txRef });
    if (existing && existing.status === "success") {
      return res.status(200).json({ received: true });
      }

     // Verify with Chapa API before marking paid
    const { success, status } = await verifyTransaction(txRef);
    if (status !== "success") {
      return res.status(200).json({ received: true, note: "Verification failed" });
      }

     // Update payment record
    await Payment.findOneAndUpdate(
       { tx_ref: txRef },
       { status: "success", chapa_ref_id: data.reference || null },
       { upsert: true, new: true }
      );

    res.status(200).json({ received: true });
    } catch (error) {
    console.error("[Chapa] Webhook Error:", error);
    res.status(200).json({ received: true }); // Always 200 to prevent retries
    }
};
