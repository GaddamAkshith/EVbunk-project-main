import stripe from "../config/stripe.js";
import { createStripeCustomer } from "../helpers/stripeServices.js";
import Booking from "../models/bookingsModel.js";
import Station from "../models/stationsModel.js";
import User from "../models/usersModel.js";

export const getSavedPaymentMethods = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // create stripe customer if missing
    if (!user.stripeCustomerId) {
      const stripeCustomer = await createStripeCustomer({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      });
      user.stripeCustomerId = stripeCustomer.id;
      await user.save();
    }

    // saved card methods
    const methods = await stripe.paymentMethods.list({
      customer: user.stripeCustomerId,
      type: "card",
    });

    return res.status(200).json(methods.data);
  } catch (error) {
    console.error("Failed to fetch payment methods:", error.message);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

export const detachPaymentMethod = async (req, res) => {
  const { methodId } = req.params;

  try {
    const detached = await stripe.paymentMethods.detach(methodId);
    res.status(200).json({ message: "Payment method deleted", detached });
  } catch (err) {
    console.error("Failed to detach payment method:", err.message);
    res.status(500).json({ message: "Failed to delete payment method" });
  }
};

export const createPaymentIntent = async (req, res) => {
  try {
    const {
      stationId,
      startTime,
      numberOfSessions,
      vehicleRegNumber,
      paymentMethodId,
    } = req.body;

    const userId = req.user._id;

    const user = await User.findById(userId);
    const station = await Station.findById(stationId);

    const totalCost = station.pricePerSession * numberOfSessions;

    // Create Stripe customer if not already on the user
    if (!user.stripeCustomerId) {
      const customer = await stripe.customers.create({ email: user.email });
      user.stripeCustomerId = customer.id;
      await user.save();
    }

    // Create the booking in the database
    const booking = await Booking.create({
      user: user._id,
      station: station._id,
      startTime: new Date(startTime),
      numberOfSessions,
      vehicleRegNumber,
      status: "pending",
      paymentStatus: "unpaid",
    });

    // Create the Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalCost * 100), // Cents
      currency: "usd",
      customer: user.stripeCustomerId,
      payment_method: paymentMethodId || undefined,
      confirm: false,
      metadata: {
        bookingId: booking._id.toString(),
        userId: user._id.toString(),
        stationId: station._id.toString(),
      },
    });

    // Link the PaymentIntent ID to booking
    booking.stripePaymentId = paymentIntent.id;
    await booking.save();

    return res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      bookingId: booking.id,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.error("Failed to create payment intent:", error);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

export const createSetupIntent = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.stripeCustomerId) {
      return res
        .status(400)
        .json({ message: "User has no Stripe customer ID" });
    }

    const setupIntent = await stripe.setupIntents.create({
      customer: user.stripeCustomerId,
    });

    res.status(200).json({ clientSecret: setupIntent.client_secret });
  } catch (error) {
    console.error("SetupIntent error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const createCheckoutSession = async (req, res) => {
  try {
    const { stationId, startTime, numberOfSessions, vehicleRegNumber } =
      req.body;
    const userId = req.user?._id;

    // get user and station from DB
    const user = await User.findById(userId);
    const station = await Station.findById(stationId);

    if (!user) return res.status(404).json({ message: "User not found" });
    if (!station) return res.status(404).json({ message: "Station not found" });

    const totalCost = station.pricePerSession * numberOfSessions;

    // create Stripe customer if needed
    if (!user.stripeCustomerId) {
      const customer = await stripe.customers.create({ email: user.email });
      user.stripeCustomerId = customer.id;
      await user.save();
    }

    // create booking with unpaid and pending status
    const booking = await Booking.create({
      user: user._id,
      vehicleRegNumber,
      station: station._id,
      startTime: new Date(startTime),
      numberOfSessions,
      status: "pending",
      paymentStatus: "unpaid",
    });

    // create the Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      customer: user.stripeCustomerId,
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: Math.round(totalCost * 100),
            product_data: {
              name: `Booking at ${station.name}`,
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.CLIENT_ORIGIN}/booking-success?bookingId=${booking._id}`,
      cancel_url: `${process.env.CLIENT_ORIGIN}/stations/${stationId}`,
      metadata: {
        bookingId: booking._id.toString(),
        userId: user._id.toString(),
        stationId: station._id.toString(),
      },
    });

    // update booking stripePaymentID
    booking.stripePaymentId = session.id;
    await booking.save();

    // send response
    return res.status(200).json({ url: session.url, bookingId: booking._id });
  } catch (error) {
    console.error("Failed to create checkout session:", error);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};