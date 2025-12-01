import { body } from "express-validator";
import mongoose from "mongoose";
import User from "../models/usersModel.js";
import Station from "../models/stationsModel.js";
import Booking from "../models/bookingsModel.js";

// Create validator
export const createBookingValidation = () => [
  body("user")
    .notEmpty()
    .withMessage("User is required")
    .isMongoId()
    .withMessage("Invalid User ID")
    .custom(async (userId) => {
      const userExists = await User.findById(userId);
      if (!userExists) {
        return Promise.reject("User does not exist");
      }
    }),

  body("station")
    .notEmpty()
    .withMessage("Station is required")
    .isMongoId()
    .withMessage("Invalid Station ID")
    .custom(async (stationId) => {
      const stationExists = await Station.findById(stationId);
      if (!stationExists) {
        return Promise.reject("Station does not exist");
      }
    }),

  body("startTime")
    .notEmpty()
    .withMessage("Start time is required")
    .isISO8601()
    .toDate()
    .withMessage("Invalid date format"),

  body("numberOfSessions")
    .notEmpty()
    .withMessage("Number of sessions is required")
    .isInt({ min: 1 })
    .withMessage("Must be at least 1"),

  body("vehicleRegNumber")
    .notEmpty()
    .withMessage("Vehicle registration number is required")
    .isString()
    .withMessage("Vehicle registration number must be a string")
    .matches(/^[A-Z0-9 -]{2,15}$/i)
    .withMessage("Invalid vehicle registration number format"),

  body("stripePaymentId")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Stripe Payment ID must be a string")
    .notEmpty()
    .withMessage("Stripe Payment ID cannot be empty if provided"),
];

// Update validator
export const updateBookingValidation = () => [
  body("user")
    .optional()
    .isMongoId()
    .withMessage("Invalid User ID")
    .custom(async (userId) => {
      const userExists = await User.findById(userId);
      if (!userExists) {
        return Promise.reject("User does not exist");
      }
    }),

  body("station")
    .optional()
    .isMongoId()
    .withMessage("Invalid Station ID")
    .custom(async (stationId) => {
      const stationExists = await Station.findById(stationId);
      if (!stationExists) {
        return Promise.reject("Station does not exist");
      }
    }),

  body("startTime")
    .optional()
    .isISO8601()
    .toDate()
    .withMessage("Invalid date format"),

  body("numberOfSessions")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Must be at least 1"),

  body("stripePaymentId")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Stripe Payment ID must be a string")
    .notEmpty()
    .withMessage("Stripe Payment ID cannot be empty if provided"),

  body("vehicleRegNumber")
    .optional()
    .isString()
    .withMessage("Vehicle registration number must be a string")
    .matches(/^[A-Z0-9 -]{2,15}$/i)
    .withMessage("Invalid vehicle registration number format"),

  body("status")
    .optional()
    .isIn(["pending", "confirmed", "inProgress", "completed", "cancelled"])
    .withMessage("Invalid status value"),

  body("paymentStatus")
    .optional()
    .isIn(["unpaid", "paid", "failed"])
    .withMessage("Invalid payment status"),
];

export const validateBookingId = async (req, res, next) => {
  const { id } = req.params;

  // Check if param ID is a valid MongoDB ObjectId
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid Booking ID" });
  }

  try {
    // Check if the provided booking exists in the database
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    req.booking = booking;

    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const moveBookingValidation = () => [
  body("startTime")
    .optional()
    .isISO8601()
    .toDate()
    .withMessage("Invalid date format")
];

export const confirmBookingValidation = () => [
  body("stripePaymentId")
    .isString()
    .withMessage("Stripe Payment ID must be a string")
    .notEmpty()
    .withMessage("Stripe Payment ID cannot be empty if provided")
];
