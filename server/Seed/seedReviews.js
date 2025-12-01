import mongoose from "mongoose";
import dotenv from "dotenv";
import { faker } from "@faker-js/faker";
import Review, { updateStationRating } from "../models/reviewsModel.js";
import Booking from "../models/bookingsModel.js";
import Station from "../models/stationsModel.js";
import User from "../models/usersModel.js";

dotenv.config();

export const seedReview = async (stationId, reviewsData) => {
  let shouldDisconnect = false;

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(process.env.MONGO_URL, { dbName: "EVbunk" });
    shouldDisconnect = true;
    console.log("Connected to MongoDB in Review seed file.");
  }

  const station = await Station.findById(stationId);
  if (!station) {
    console.error("Station not found");
    return;
  }

  for (const data of reviewsData) {
    const { user, rating, comment } = data;

    try {
      const userDoc = await User.findById(user);
      if (!userDoc) {
        console.warn(`Skipping review — User ${user} not found.`);
        continue;
      }

      // Prevent duplicate review before trying to insert
      const existingReview = await Review.findOne({ user, station: stationId });
      if (existingReview) {
        console.warn(`Duplicate review skipped for user ${user}`);
        continue;
      }

      const existingBooking = await Booking.findOne({
        user,
        station: stationId,
        status: "confirmed",
      }).sort({ startTime: -1 });

      const review = new Review({
        user,
        station: stationId,
        rating: Number(rating),
        comment: comment || faker.lorem.sentence(),
        booking: existingBooking?._id,
      });

      await review.save();
      console.log(`Review added by ${userDoc.email || userDoc._id}`);
    } catch (err) {
      console.error(`Failed to add review by user ${user}:`, err.message);
    }
  }

  await updateStationRating(stationId);
  console.log("Station rating updated");

  if (shouldDisconnect) {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
};

// // Sample use:
// const reviews = await seedReview("6822b10219c1862a631c778b", [
//   {
//     user: "6817dc586c5db272f6ee29c9",
//     rating: "4",
//     // comment: "Fast and reliable!",
//   },
// ]);

// console.log(reviews);
