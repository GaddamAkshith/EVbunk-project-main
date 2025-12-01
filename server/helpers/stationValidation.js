import { body, param, query } from "express-validator";
import mongoose from "mongoose";
import Station from "../models/stationsModel.js";
import { CHARGER_TYPE, DAYS } from "./constants.js";
import User from "../models/usersModel.js";
import { MILES_METER_RATIO } from "../constants/common.js";

export const createStationValidation = () => [
  body("name").notEmpty().withMessage("Station name is required"),
  body("images")
    .optional()
    .isArray({ max: 3 })
    .withMessage("Images must be an array with max 3 items"),
  body("images.*")
    .optional()
    .custom((value) => {
      const isValid = /^data:image\/(jpeg|jpg|png|webp);base64,/.test(value);
      if (!isValid)
        throw new Error("Each image must be a valid base64-encoded image");
      return true;
    }),
  body("location")
    .exists()
    .withMessage("Station location is required")
    .custom((location) => {
      if (typeof location === "object" && Object.keys(location).length === 0) {
        throw new Error("Location cannot be an empty object");
      }

      let requiredKeys = ["address", "coordinates", "city", "state", "zip"];

      Object.keys(location).map((key) => {
        if (!requiredKeys.includes(key)) {
          throw new Error(`${key} is a required!`);
        }
      });

      return true;
    }),

  body("chargerType")
    .exists()
    .withMessage("Charger Type is required")
    .isIn(CHARGER_TYPE)
    .withMessage(`Charger Type must be in ${CHARGER_TYPE}`),

  body("availability")
    .exists()
    .withMessage("Availability is required")
    .custom((availability) => {
      if (
        typeof availability === "object" &&
        Object.keys(availability).length === 0
      ) {
        throw new Error("Availability cannot be an empty object");
      }

      let requiredKeys = ["from", "to", "days"];

      Object.keys(availability).map((key) => {
        if (!requiredKeys.includes(key)) {
          throw new Error(`${key} is a required!`);
        }
      });

      return true;
    }),

  body("pricePerSession")
    .notEmpty()
    .withMessage("Price per session is required")
    .isFloat({ min: 1.0, max: 200.0 })
    .withMessage("Must be at least 1"),

  body("owner")
    .notEmpty()
    .withMessage("Owner is required")
    .isMongoId()
    .withMessage("Invalid User ID")
    .custom(async (ownerId) => {
      const userExists = await User.findById(ownerId);
      if (!userExists) {
        return Promise.reject("Owner does not exist");
      }
    }),
];

export const getNearestStationValidations = () => [
  body("lat")
    .notEmpty()
    .withMessage("Latitude is required!")
    .isNumeric()
    .withMessage("Must be a number!"),
  body("lon")
    .notEmpty()
    .withMessage("Longitude is required!")
    .isNumeric()
    .withMessage("Must be a number!"),
];

export const metersToMiles = (meters) => {
  const miles = meters / MILES_METER_RATIO;
  return miles.toFixed(2);
};

export const secToTime = (time) => {
  let date = new Date(0);
  date.setSeconds(time);
  let timeString = date.toISOString().substring(11, 19);
  return timeString;
};

export const validateStationId = async (req, res, next) => {
  const { id } = req.params;

  // Check if param ID is a valid MongoDB ObjectId
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid Booking ID" });
  }

  try {
    // Check if the provided booking exists in the database
    const station = await Station.findById(id);
    if (!station) {
      return res.status(404).json({ error: "Station not found" });
    }

    req.station = station;

    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const validateAvailableSlots = [
  param("stationId")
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

  query("date")
    .notEmpty()
    .withMessage("Date is required")
    .isISO8601({ strict: true })
    .withMessage("Date must be in YYYY-MM-DD format"),
];

export const validateCheckSlotAvailability = [
  param("stationId")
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

  query("startTime")
    .notEmpty()
    .withMessage("Start time is required")
    .isISO8601()
    .withMessage("Start time must be a valid ISO date"),

  query("endTime")
    .notEmpty()
    .withMessage("End time is required")
    .isISO8601()
    .withMessage("End time must be a valid ISO date"),
];

export const deleteStationValidation = () => [
  param("stationId")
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
];

export const updateStationValidation = () => [
  param("stationId")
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
  body("name").notEmpty().withMessage("Station name is required"),
  body("newImages")
    .optional()
    .isArray({ max: 3 })
    .withMessage("Images must be an array with max 3 items"),
  body("newImages.*")
    .optional()
    .custom((value) => {
      const isValid = /^data:image\/(jpeg|jpg|png|webp);base64,/.test(value);
      if (!isValid)
        throw new Error("Each image must be a valid base64-encoded image");
      return true;
    }),
  body("location")
    .exists()
    .withMessage("Station location is required")
    .custom((location) => {
      if (typeof location === "object" && Object.keys(location).length === 0) {
        throw new Error("Location cannot be an empty object");
      }

      let requiredKeys = ["address", "coordinates", "city", "state", "zip"];

      Object.keys(location).map((key) => {
        if (!requiredKeys.includes(key)) {
          throw new Error(`${key} is a required!`);
        }
      });

      return true;
    }),

  body("chargerType")
    .exists()
    .withMessage("Charger Type is required")
    .isIn(CHARGER_TYPE)
    .withMessage(`Charger Type must be in ${CHARGER_TYPE}`),

  body("availability")
    .exists()
    .withMessage("Availability is required")
    .custom((availability) => {
      if (
        typeof availability === "object" &&
        Object.keys(availability).length === 0
      ) {
        throw new Error("Availability cannot be an empty object");
      }

      let requiredKeys = ["from", "to", "days"];

      Object.keys(availability).map((key) => {
        if (!requiredKeys.includes(key)) {
          throw new Error(`${key} is a required!`);
        }
      });

      return true;
    }),

  body("pricePerSession")
    .notEmpty()
    .withMessage("Price per session is required")
    .isFloat({ min: 1.0, max: 200.0 })
    .withMessage("Must be at least 1"),

  body("owner")
    .notEmpty()
    .withMessage("Owner is required")
    .isMongoId()
    .withMessage("Invalid User ID")
    .custom(async (ownerId) => {
      const userExists = await User.findById(ownerId);
      if (!userExists) {
        return Promise.reject("Owner does not exist");
      }
    }),
];
