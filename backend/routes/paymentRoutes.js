import express from "express";
const router = express.Router();

// 🎮 Controllers Import (.js extension is mandatory in ESM)
import {
  createRazorpayOrder,
  verifyPayment,
  getRazorpayKey,
  createChapaOrder,
  verifyChapaPayment,
  getChapaKey,
  chapaCallback,
  chapaWebhook,
} from "../controllers/paymentController.js";

// 🛡️ Auth Middleware
import { protect } from "../middleware/authMiddleware.js";

// ============================================================
// 💳 RAZORPAY PAYMENT PROTOCOLS (Fallback)
// ============================================================

/**
 * @desc    Fetch Razorpay Public Key for Frontend
 * @route   GET /api/v1/payment/key
 * @access  Private (To prevent unauthorized API scraping)
 */
router.route("/key").get(protect, getRazorpayKey);

/**
 * @desc    Initiate a new payment order
 * @route   POST /api/v1/payment/create-order
 * @access  Private
 */
router.route("/create-order").post(protect, createRazorpayOrder);

/**
 * @desc    Verify signature and update order status in DB
 * @route   POST /api/v1/payment/verify
 * @access  Private
 */
router.route("/verify").post(protect, verifyPayment);

// ============================================================
// 💳 CHAPA PAYMENT PROTOCOLS (Ethiopian Payment Gateway)
// ============================================================

/**
 * @desc    Fetch Chapa Public Key for Frontend
 * @route   GET /api/v1/payment/chapa/key
 * @access  Private
 */
router.route("/chapa/key").get(protect, getChapaKey);

/**
 * @desc    Initialize Chapa transaction & get checkout URL
 * @route   POST /api/v1/payment/chapa/initialize
 * @access  Private
 */
router.route("/chapa/initialize").post(protect, createChapaOrder);

/**
 * @desc    Verify Chapa payment by tx_ref (frontend verify page)
 * @route   GET /api/v1/payment/chapa/verify/:tx_ref
 * @access  Private
 */
router.route("/chapa/verify/:tx_ref").get(protect, verifyChapaPayment);

/**
 * @desc    Chapa callback (GET — Chapa calls after payment)
 * @route   GET /api/v1/payment/chapa/callback
 * @access  Public (Chapa callback)
 */
router.route("/chapa/callback").get(chapaCallback);

/**
 * @desc    Chapa Webhook (POST — async payment confirmations)
 * @route   POST /api/v1/payment/chapa/webhook
 * @access  Public (webhook)
 */
router.route("/chapa/webhook").post(chapaWebhook);

// 🚀 Export for Server.js
export default router;
