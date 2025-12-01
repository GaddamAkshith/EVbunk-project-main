import express from "express";
import { userFunctions } from "../data/index.js";

import {
  updateUserValidation,
  validateUserId,
} from "../helpers/userValidation.js";
import validateRequest from "../middleware/validateRequest.js";
import { getProviderEarnings, getProviderEarnings3Months } from "../data/earnings.js";
import { ROLES } from "../helpers/constants.js";
import roleCheck from "../middleware/roleCheck.js";

const router = express.Router();

// Get all users
router.get("/", userFunctions.getAllUsers);

// Get Provider Earning
router.route("/earnings").get(roleCheck([ROLES.PROVIDER]), async (req, res) => {
  try {
    const providerId = req.user._id;
    const earnings = await getProviderEarnings(providerId);
    res.status(200).json({ earnings });
  } catch (err) {
    console.error("Error fetching provider earnings:", err);
    res.status(500).json({
      message: "Failed to fetch provider earnings",
      error: err.message,
    });
  }
});

router.route("/earnings-3-months").get(roleCheck([ROLES.PROVIDER]), async (req, res) => {
  try {
    const providerId = req.user._id;
    const earnings = await getProviderEarnings3Months(providerId);
    res.status(200).json({ earnings });
  } catch (err) {
    console.error("Error fetching provider earnings:", err);
    res.status(500).json({
      message: "Failed to fetch provider earnings",
      error: err.message,
    });
  }
});

// Get User by id
router.get("/:id", validateUserId, userFunctions.getUserById);

router.get(
  "/provider/allBookings/:id",
  validateUserId,
  roleCheck([ROLES.PROVIDER]),
  validateRequest,
  userFunctions.getAllProviderBookings
);

// Update User route
router.patch(
  "/:id",
  validateUserId,
  updateUserValidation(),
  validateRequest,
  userFunctions.updateUser
);

router.delete(
  "/:id",
  validateUserId,
  userFunctions.deleteUser
);

export default router;
