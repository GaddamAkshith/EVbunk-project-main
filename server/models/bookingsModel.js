import mongoose from "mongoose";
import Station from "./stationsModel.js";
import User from "./usersModel.js";
import stripe from "../config/stripe.js";
import { PROVIDER_SHARE_PERCENTAGE } from "../helpers/constants.js";

export const SESSION_MINUTES = 15;

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    vehicleRegNumber: {
      type: String,
      required: true,
      trim: true,
    },

    station: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Station",
      required: true,
    },

    startTime: {
      type: Date,
      required: true,
    },

    numberOfSessions: {
      type: Number,
      required: true,
      min: 1,
    },

    endTime: {
      type: Date,
      // auto-calculated based on start time and number of sessions
    },

    totalCost: {
      type: Number,
      // auto-calculated based on price per session from station
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "inProgress", "completed", "cancelled"],
      default: "pending",
    },

    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "failed"],
      default: "unpaid",
    },

    stripePaymentId: {
      type: String,
      default: null,
    },
    providerEarningsCredited: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// calculate endTime based on number of sessions and start time
bookingSchema.pre("save", async function (next) {
  if (this.startTime && this.numberOfSessions) {
    const durationInMs = this.numberOfSessions * SESSION_MINUTES * 60 * 1000;
    this.endTime = new Date(this.startTime.getTime() + durationInMs);
  }

  // calculate totalCost using price per session from station
  if (
    (this.isModified("numberOfSessions") || this.isModified("station")) &&
    this.station
  ) {
    try {
      const station = await Station.findById(this.station).select(
        "pricePerSession"
      );
      if (!station) throw new Error("Station not found");

      this.totalCost = this.numberOfSessions * station.pricePerSession;
    } catch (err) {
      return next(err);
    }
  }
  next();
});

//  Add/update provider earnings using post-save
bookingSchema.post("save", async function (doc) {
  if (this.status === "cancelled") return;

  if (doc.providerEarningsCredited) return;
  try {
    if (!doc.totalCost) return;

    const station = await Station.findById(doc.station).select("owner");
    if (!station) return;

    const providerId = station.owner;
    const providerShare = doc.totalCost * PROVIDER_SHARE_PERCENTAGE;

    await User.findByIdAndUpdate(providerId, {
      $inc: { totalEarnings: providerShare },
      $push: {
        pendingEarnings: {
          amount: providerShare,
          station: doc.station,
          booking: doc._id,
          dateEarned: new Date(),
        },
      },
    });
    //console.log(await User.findById(station.owner));

    // update booking for earning added boolean
    doc.providerEarningsCredited = true;
    await doc.save({ validateBeforeSave: false });
  } catch (err) {
    console.error("Failed to update provider earnings:", err);
  }
});

//For cancellations. Refunds the request, and undoes any calculations for
//providers.
bookingSchema.pre("save", async function (next) {
  if (!(this.isModified("status") && this.status === "cancelled"))
    return next();
  if (!this.totalCost) return next();

  try {
    const station = await Station.findById(this.station);
    if (!station) throw new Error("Cannot find station");

    //Provider earnings
    if (this.providerEarningsCredited) {
      const providerShare = this.totalCost * PROVIDER_SHARE_PERCENTAGE * -1; //Decrement

      await User.findByIdAndUpdate(station.owner, {
        $inc: { totalEarnings: providerShare },
        $pull: {
          pendingEarnings: {
            booking: this._id,
          },
        },
      });
      this.providerEarningsCredited = false;
      //console.log(await User.findById(station.owner));
    }

    //Payment info
    if (this.stripePaymentId !== null && this.paymentStatus === "paid") {
      try {
        let details = await stripe.refunds.create({
          payment_intent: this.stripePaymentId,
        });
      } catch (e) {
        if (e.raw.code !== "resource_missing") {
          console.error(e);
          throw e;
        }
      }
      // console.log(details);
    }
  } catch (e) {
    console.error(e);
    return next(e);
  }
  return next();
});

bookingSchema.index({ station: 1, startTime: 1, totalCost: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
