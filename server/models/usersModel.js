import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    firebaseUID: {
      type: String,
      required: true,
      unique: true,
    },

    role: {
      type: String,
      enum: ["user", "provider", "admin"],
      default: "user",
    },
    profileStatus: {
      type: String,
      enum: ["pending", "approved"],
      default: "pending",
    },

    // optional for EV users
    vehicleType: {
      type: String,
      enum: [
        "sedan",
        "suv",
        "hatchback",
        "pickup",
        "van",
        "coupe",
        "convertible",
        "motorcycle",
        "truck",
        "bus",
        "other",
      ],
      default: "sedan",
    },

    // Provider-related
    stations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Station",
      },
    ],

    totalEarnings: {
      type: Number,
      default: 0,
    },
    withdrawnEarnings: {
      type: Number,
      default: 0,
    },
    pendingEarnings: [
      {
        amount: Number,
        station: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Station",
        },
        //Necessary for cancellations to go through
        booking: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Booking",
        },
        dateEarned: Date,
      },
    ],

    // Stripe id for payments
    stripeCustomerId: {
      type: String,
      default: null,
    },

    // Relationships
    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
      },
    ],

    // Account status (deleted or not)
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
