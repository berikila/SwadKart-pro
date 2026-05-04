import { Chapa } from "chapa-nodejs";

const chapa = new Chapa({
  secretKey: process.env.CHAPA_SECRET_KEY,
});

/**
 * Initialize a Chapa transaction and return the checkout URL.
 * @param {object} params
 * @param {string} params.firstName
 * @param {string} params.lastName
 * @param {string} params.email
 * @param {string} [params.phoneNumber] - Ethiopian format: 09XXXXXXXX or 07XXXXXXXX
 * @param {string} params.amount - Total amount in ETB
 * @param {string} params.txRef - Unique transaction reference
 * @param {string} params.callbackUrl - URL for webhook/callback after payment
 * @param {string} params.returnUrl - URL user is redirected to after payment
 * @param {string} [params.description] - Order description shown on checkout
 * @returns {Promise<{ checkoutUrl: string }>}
 */
const initializeTransaction = async (params) => {
  try {
    const response = await chapa.initialize({
      first_name: params.firstName,
      last_name: params.lastName,
      email: params.email,
      phone_number: params.phoneNumber || null,
      currency: "ETB",
      amount: params.amount,
      tx_ref: params.txRef,
      callback_url: params.callbackUrl,
      return_url: params.returnUrl,
      customization: {
        title: "MaedUS - Food Delivery",
        description: params.description || "Order payment",
      },
    });

    if (response?.data?.checkout_url) {
      return { checkoutUrl: response.data.checkout_url };
    }

    throw new Error("Chapa did not return a checkout URL");
  } catch (error) {
    console.error("[Chapa] Initialize error:", error.message);
    throw error;
  }
};

/**
 * Verify a Chapa transaction by tx_ref.
 * @param {string} txRef - Transaction reference
 * @returns {Promise<object>} - Transaction details including status
 */
const verifyTransaction = async (txRef) => {
  try {
    const response = await chapa.verify({ tx_ref: txRef });

    if (response?.data) {
      return {
        success: response.data.status === "successful",
        data: response.data,
      };
    }

    throw new Error("Chapa verification returned no data");
  } catch (error) {
    console.error("[Chapa] Verify error:", error.message);
    throw error;
  }
};

/**
 * Verify webhook signature to ensure the request is from Chapa.
 * @param {string} payload - Raw request body (string)
 * @param {string} signature - X-Chapa-Token or X-Chapa-Signature header value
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

export { chapa, initializeTransaction, verifyTransaction, verifyWebhookSignature };
