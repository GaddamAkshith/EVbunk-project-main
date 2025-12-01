import { body } from "express-validator";
import Station from "../models/stationsModel.js";

export const validateCreatePaymentIntent = [
  body("stationId")
    .notEmpty()
    .withMessage("Station ID is required")
    .isMongoId()
    .withMessage("Invalid Station ID")
    .custom(async (stationId) => {
      const station = await Station.findById(stationId);
      if (!station) {
        return Promise.reject("Station does not exist");
      }
    }),

  body("startTime")
    .notEmpty()
    .withMessage("Start time is required")
    .isISO8601()
    .toDate()
    .withMessage("Invalid start time format"),

  body("numberOfSessions")
    .notEmpty()
    .withMessage("Number of sessions is required")
    .isInt({ min: 1 })
    .withMessage("Number of sessions must be at least 1"),

  body("vehicleRegNumber")
    .notEmpty()
    .withMessage("Vehicle registration number is required")
    .isString()
    .withMessage("Vehicle registration number must be a string")
    .matches(/^[A-Z0-9 -]{2,15}$/i)
    .withMessage("Invalid vehicle registration number format"),

  body("paymentMethodId")
    .optional()
    .isString()
    .withMessage("Payment Method ID must be a string"),
];

export const validateCreateCheckoutSession = [
  body("stationId")
    .notEmpty()
    .withMessage("Station ID is required")
    .isMongoId()
    .withMessage("Invalid Station ID")
    .custom(async (stationId) => {
      const station = await Station.findById(stationId);
      if (!station) {
        return Promise.reject("Station does not exist");
      }
    }),

  body("startTime")
    .notEmpty()
    .withMessage("Start time is required")
    .isISO8601()
    .toDate()
    .withMessage("Invalid date format for start time"),

  body("numberOfSessions")
    .notEmpty()
    .withMessage("Number of sessions is required")
    .isInt({ min: 1 })
    .withMessage("Number of sessions must be at least 1"),

  body("vehicleRegNumber")
    .notEmpty()
    .withMessage("Vehicle registration number is required")
    .isString()
    .withMessage("Vehicle registration number must be a string")
    .matches(/^[A-Z0-9 -]{2,15}$/i)
    .withMessage("Invalid vehicle registration number format"),
];
