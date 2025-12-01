import mongoose from "mongoose";
import Station from "./stationsModel.js";

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    station: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Station",
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      default: "",
      trim: true,
    },

    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: false,
    },
  },
  { timestamps: true }
);

// no duplicate reviews by same user on the same station
reviewSchema.index({ user: 1, station: 1 }, { unique: true });

const Review = mongoose.model("Review", reviewSchema);

// Controller function to update average station rating
const updateStationRating = async (stationId, reviewId) => {
  const reviews = await Review.find({ station: stationId });

  const reviewCount = reviews.length;
  const averageRating =
    reviewCount > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount
      : 0;

  await Station.findByIdAndUpdate(
    stationId,
    {
      averageRating,
      reviewCount,
      $addToSet: { reviews: reviewId },
    },
    { new: true }
  );
};

export { updateStationRating };
export default Review;
