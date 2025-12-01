import express from "express";
import stripe from "../config/stripe.js";
import Booking from "../models/bookingsModel.js";

const router = express.Router();

router.post(
  "/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
      console.log("Webhook verified:", event.type);
    } catch (err) {
      console.error("❌ Invalid signature:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const { userId, stationId, startTime, endTime, vehicleRegNumber, amount } =
        session.metadata;

      try {
        await Booking.create({
          user: userId,
          station: stationId,
          startTime,
          endTime,
          totalCost: Number(amount),
          vehicleRegNumber,
          status: "confirmed",
          paymentStatus: "paid",
        });

        console.log("🚀 Booking created successfully after payment");
      } catch (error) {
        console.error("❌ Booking creation failed:", error);
      }
    }

    res.json({ received: true });
  }
);

export default router;
