import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amount: {
      type: Number,
      required: true, // total amount
    },

    currency: {
      type: String,
      default: "inr",
    },

    status: {
      type: String,
      enum: ["unpaid", "paid", "failed", "refunded"],
      default: "unpaid",
    },

    stripeSessionId: {
      type: String, //  Stripe Checkout sessions
      default: null,
    },

    stripePaymentIntentId: {
      type: String, //  Stripe Payment Intents
      default: null,
    },

    paymentMethod: {
      type: String, // e.g., card, apple_pay
      default: "card",
    },

    receiptUrl: {
      type: String, // Stripe receipt link
      default: null,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
