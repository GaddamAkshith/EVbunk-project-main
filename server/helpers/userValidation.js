import { body, param } from "express-validator";
import mongoose from "mongoose";
import User from "../models/usersModel.js";

// Validation for updating user
export const updateUserValidation = () => [
  body("firstName")
    .optional()
    .isString()
    .withMessage("First Name must be a string")
    .notEmpty()
    .withMessage("First Name cannot be empty"),

  body("lastName")
    .optional()
    .isString()
    .withMessage("Last Name must be a string")
    .notEmpty()
    .withMessage("Last Name cannot be empty"),

  body("email")
    .optional()
    .isEmail()
    .withMessage("Invalid email format")
    .custom(async (email, { req }) => {
      const existingUser = await User.findOne({ email });
      if (existingUser && existingUser._id.toString() !== req.params.id) {
        return Promise.reject("Email already in use by another user");
      }
    }),

  body("role")
    .optional()
    .isIn(["user", "provider", "admin"])
    .withMessage("Invalid role"),

  body("vehicleType")
    .optional()
    .isIn([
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
    ])
    .withMessage("Invalid vehicle type"),

  body("profileStatus")
    .optional()
    .isIn(["pending", "approved"])
    .withMessage("Invalid profile status"),
];

// Middleware to validate id param
export const validateUserId = async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid User ID" });
  }

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// validate withdrawal earnings function
export const validateWithdrawEarnings = [
  param("id").isMongoId().withMessage("Invalid provider ID"),
];
