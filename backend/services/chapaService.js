import axios from "axios";
import { v4 as uuidv4 } from "uuid";

const CHAPA_BASE_URL = process.env.CHAPA_BASE_URL || "https://api.chapa.co/v1";

/**
 * Initialize a Chapa transaction.
 * Returns { checkoutUrl, txRef }
 */
const initializeTransaction = async (params) => {
  try {
    const tx_ref = `swadkart-${uuidv4()}`;

    const payload = {
      amount: String(params.amount), // Chapa expects string
      currency: "ETB",
      email: params.email,
      first_name: params.firstName,
      last_name: params.lastName,
      phone_number: params.phoneNumber || null, // format: 09xxxxxxxx
      tx_ref,
      callback_url: `${process.env.SERVER_URL || process.env.FRONTEND_URL || "http://localhost:5000"}/api/v1/payment/chapa/callback`,
      return_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/payment/verify?tx_ref=${tx_ref}`,
      customization: {
        title: "SwadKart Food Delivery",
        description: params.description || "Pay for your food order",
       },
     };

    const { data } = await axios.post(
      `${CHAPA_BASE_URL}/transaction/initialize`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
          "Content-Type": "application/json",
          },
        }
      );

    return {
      checkoutUrl: data.data.checkout_url,
      txRef: tx_ref,
      };
   } catch (error) {
    console.error("[Chapa] Initialize error:", error.response?.data || error.message);
    throw error;
   }
};

/**
 * Verify a Chapa transaction by tx_ref.
 * Returns { success, status, data }
 */
const verifyTransaction = async (txRef) => {
  try {
    const { data } = await axios.get(
      `${CHAPA_BASE_URL}/transaction/verify/${txRef}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
          },
        }
      );

    const chapaStatus = data.data.status; // 'success' | 'failed'
    return {
      success: chapaStatus === "success",
      status: chapaStatus,
      data: data.data,
      };
   } catch (error) {
    console.error("[Chapa] Verify error:", error.response?.data || error.message);
    throw error;
   }
};

/**
 * Verify webhook signature to ensure the request is from Chapa.
 * @param {string} payload - Raw request body (string)
 * @param {string} signature - X-Chapa-Signature header value
 * @param {string} secret - CHAPA_WEBHOOK_SECRET env var
 * @returns {boolean}
 */
const verifyWebhookSignature = (payload, signature, secret) => {
  if (!signature || !secret) return false;

  const crypto = await import("crypto");
  const expected = crypto.default
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

  return crypto.default.timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(expected, "hex")
    );
};

export { initializeTransaction, verifyTransaction, verifyWebhookSignature };
