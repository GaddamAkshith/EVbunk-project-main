import mongoose from "mongoose";
import dotenv from "dotenv";
import Station from "../models/stationsModel.js";
import User from "../models/usersModel.js";
import {
  PROVIDER_SHARE_PERCENTAGE,
  SESSION_MINUTES,
} from "../helpers/constants.js";
import Booking from "../models/bookingsModel.js";

dotenv.config();

const getRandomSessions = () => Math.floor(Math.random() * 8) + 1; // 1–8 sessions

export const seedFlexibleBookings = async (
  userId,
  stationId,
  bookingCount = 10
) => {
  let shouldDisconnect = false;

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(process.env.MONGO_URL, { dbName: "EVbunk" });
    shouldDisconnect = true;
    console.log("Connected to MongoDB in Booking seed file.");
  }

  const user = await User.findById(userId);
  const station = await Station.findById(stationId);

  if (!user || !station) {
    console.error("User or Station not found");
    if (shouldDisconnect) await mongoose.disconnect();
    return [];
  }

  const now = new Date();
  const createdBookings = [];

  for (let i = 0; i < bookingCount; i++) {
    let attempts = 0;
    let created = false;

    while (attempts < 5 && !created) {
      try {
        const randomOffsetDays = Math.floor(Math.random() * 37) - 30; // -30 to +6
        const randomHour = Math.floor(Math.random() * 12) + 8; // 8 AM to 8 PM

        const startTime = new Date(now);
        startTime.setDate(startTime.getDate() + randomOffsetDays);
        startTime.setHours(randomHour, 0, 0, 0);

        const numberOfSessions = getRandomSessions();
        const totalCost = station.pricePerSession * numberOfSessions;
        const endTime = new Date(
          startTime.getTime() + SESSION_MINUTES * numberOfSessions * 60 * 1000
        );

        const conflicting = await Booking.findOne({
          station: stationId,
          status: { $in: ["confirmed", "inProgress"] },
          startTime: { $lt: endTime },
          endTime: { $gt: startTime },
        });

        if (conflicting) {
          console.warn(
            `⚠️ Attempt ${
              attempts + 1
            }: Conflict at ${startTime.toISOString()} with booking ${
              conflicting._id
            }`
          );
          attempts++;
          continue;
        }

        const booking = await Booking.create({
          user: user._id,
          vehicleRegNumber: `EV-${Math.floor(1000 + Math.random() * 9000)}`,
          station: stationId,
          startTime,
          endTime,
          numberOfSessions,
          totalCost,
          status: "confirmed",
          paymentStatus: "paid",
          stripePaymentId: `seed-stripe-${Date.now()}-${i}`,
          providerEarningsCredited: true,
          createdAt: startTime,
          updatedAt: startTime,
        });

        station.bookings.push(booking._id);

        await User.findByIdAndUpdate(station.owner, {
          $inc: { totalEarnings: totalCost * PROVIDER_SHARE_PERCENTAGE },
          $push: {
            pendingEarnings: {
              amount: totalCost * PROVIDER_SHARE_PERCENTAGE,
              station: stationId,
              booking: booking._id,
              dateEarned: startTime,
            },
          },
        });

        createdBookings.push(booking);
        console.log(
          `✅ Booking ${i + 1} created at ${startTime.toISOString()}`
        );
        created = true;
      } catch (err) {
        console.error(
          `❌ Failed booking #${i + 1} (attempt ${attempts + 1}):`,
          err.message
        );
        attempts++;
      }
    }
  }

  await station.save();
  console.log(`📦 ${createdBookings.length} bookings created successfully.`);

  if (shouldDisconnect) {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }

  return createdBookings;
};

const bookings = await seedFlexibleBookings(
  "680ee4642d702773bd6ffaf5",
  "6822a226a31d59de8525ed85"
);
