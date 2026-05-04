import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
   {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
     },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
     },
    tx_ref: {
      type: String,
      required: true,
      unique: true, // critical — Chapa requires unique tx_ref per transaction
     },
    amount: {
      type: Number,
      required: true,
     },
    currency: {
      type: String,
      default: "ETB",
     },
    status: {
      type: String,
      enum: ["pending", "success", "failed", "cancelled"],
      default: "pending",
     },
    chapa_ref_id: {
      type: String, // Chapa's internal ref_id returned after payment
      default: null,
     },
   },
   { timestamps: true }
  );

export default mongoose.model("Payment", paymentSchema);
