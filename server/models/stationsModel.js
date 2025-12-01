import mongoose from "mongoose";
import { CHARGER_TYPE } from "../helpers/constants.js";

const stationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    // Geolocation data (for nearby searches)
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point",
      },
      address: {
        type: String,
        required: true,
        validate: {
          validator: function (value) {
            return value.length > 0;
          },
          message: "Address cannot be an empty string",
        },
      },
      coordinates: {
        type: [Number],
        required: [true, "Lat and Lon is required!"],
        validate: [
          {
            validator: function (coord) {
              return Array.isArray(coord) && coord.length === 2;
            },
            message: "coordinates must have exactly two numbers",
          },
          {
            validator: function (coord) {
              return coord.every(
                (num) => typeof num === "number" && !isNaN(num)
              );
            },
            message: "Each coordinate must be a valid number",
          },
        ],
      },
      city: {
        type: String,
        required: [true, "Station city is required"],
        trim: true,
        validate: {
          validator: function (value) {
            return value.length > 0;
          },
          message: "City cannot be an empty string",
        },
      },
      state: {
        type: String,
        required: [true, "Station state is required"],
        trim: true,
        validate: {
          validator: function (value) {
            return value.length > 0;
          },
          message: "State cannot be an empty string",
        },
      },
      zip: {
        type: String,
        required: [true, "Station zipcode is required"],
        trim: true,
        validate: {
          validator: function (value) {
            return value.length > 0;
          },
          message: "Zipcode cannot be an empty string",
        },
      },
    },

    chargerType: {
      type: String,
      enum: CHARGER_TYPE,
      required: true,
    },

    availability: {
      from: {
        type: String,
        required: [true, "Station availability is required"],
        trim: true,
        validate: {
          validator: function (value) {
            return value.length > 0;
          },
          message: "Station availability cannot be an empty string",
        },
      },
      to: {
        type: String,
        required: [true, "Station availability is required"],
        trim: true,
        validate: {
          validator: function (value) {
            return value.length > 0;
          },
          message: "Station availability cannot be an empty string",
        },
      },
      days: {
        type: [String],
        required: [true, "Days are required"],
        validate: [
          {
            validator: function (arr) {
              return Array.isArray(arr) && arr.length > 0;
            },
            message: "Days array must have at least one day",
          },
          {
            validator: function (arr) {
              return arr.every(
                (day) => typeof day === "string" && day.trim().length > 0
              );
            },
            message: "Days array must not contain empty strings",
          },
        ],
      },
    },

    pricePerSession: {
      type: Number,
      required: true,
      default: 0,
    },

    // pricePerKWh: {
    //   type: Number,
    //   required: true,
    // },

    isOccupied: {
      type: Boolean,
      default: false,
    },

    // Owner info (provider)
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
      },
    ],

    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review",
      },
    ],

    averageRating: {
      type: Number,
      default: 0,
    },

    reviewCount: {
      type: Number,
      default: 0,
    },

    images: [String],

    // photos: [
    //   {
    //     type: String, // store image URLs
    //   },
    // ],

    isVerified: {
      type: Boolean,
      default: false, // verified by admin
    },

    isActive: {
      type: Boolean,
      default: true, // to deactivate station from platform
    },
  },
  { timestamps: true }
);

stationSchema.index({ location: "2dsphere" });

const Station = mongoose.model("Station", stationSchema);
export default Station;
