import express from "express";
import { withdrawEarnings } from "../data/users.js";
import { validateWithdrawEarnings } from "../helpers/userValidation.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

// router.post(
//   "/:id/withdraw",
//   validateWithdrawEarnings,
//   validateRequest,
//   withdrawEarnings
// );

router.post(
  "/:id/withdraw",
  (req, res, next) => {
    console.log("🛂 Incoming request to /:id/withdraw");
    next();
  },
  validateWithdrawEarnings,
  (req, res, next) => {
    console.log("✅ Passed express-validator");
    next();
  },
  validateRequest,
  (req, res, next) => {
    console.log("✅ Passed validateRequest middleware");
    next();
  },
  withdrawEarnings
);

export default router;
