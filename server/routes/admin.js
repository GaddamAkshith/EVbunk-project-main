import express from "express";
import { adminFunctions } from "../data/index.js";
import { validationMethods } from "../helpers/validations.js";
import roleCheck from "../middleware/roleCheck.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyUserProfileExists from "../middleware/verifyUserProfileExists.js";

import Booking from "../models/bookingsModel.js";
import { ROLES, PROVIDER_SHARE_PERCENTAGE } from "../helpers/constants.js";

const router = express.Router();

/**
 * @route PATCH /admin/update-provider-profile-status/:uid
 * @desc Update provider profile status by Admin
 */
router.patch(
  "/update-provider-profile-status/:uid",
  verifyToken,
  verifyUserProfileExists,
  roleCheck([ROLES.ADMIN]),
  async (req, res) => {
    try {
      const providerUID = validationMethods.isValidString(
        req.params.uid,
        "Provider UID"
      );
      const adminUID = validationMethods.isValidString(
        req.user?.firebaseUID,
        "Admin UID"
      );
      const status = validationMethods.isValidProfileStatus(req.body.status);

      const updatedUser = await adminFunctions.updateProviderProfileStatus(
        providerUID,
        adminUID,
        status
      );

      return res.status(200).json({
        message: `Provider profile status updated to "${status}"`,
        user: updatedUser,
      });
    } catch (error) {
      console.log("Admin update profile status error:", error);
      return res.status(400).json({ message: error.message });
    }
  }
);

/**
 * @route GET /admin/providers
 * @desc Get all providers awaiting approval
 */
router.get(
  "/providers",
  verifyToken,
  verifyUserProfileExists,
  roleCheck([ROLES.ADMIN]),
  async (req, res) => {
    try {
      const providers = await adminFunctions.getAllProviders();
      return res.status(200).json({ providers });
    } catch (error) {
      console.error("Get providers error:", error);
      return res.status(500).json({ message: "Failed to load providers" });
    }
  }
);

/**
 * @route GET /admin/earnings/summary
 * @desc Get platform earnings dashboard summary
 */
router.get(
  "/earnings/summary",
  verifyToken,
  verifyUserProfileExists,
  roleCheck([ROLES.ADMIN]),
  async (req, res) => {
    try {
      const now = new Date();
      const dayMs = 24 * 60 * 60 * 1000;

      const bookings = await Booking.find({
        status: "confirmed",
        paymentStatus: "paid",
      });

      const totalEarnings = bookings.reduce((sum, b) => sum + b.totalCost, 0);
      const recent = (days) =>
        bookings
          .filter((b) => now - new Date(b.startTime) <= days * dayMs)
          .reduce((sum, b) => sum + b.totalCost, 0);

      const totalWithdrawn = bookings
        .filter((b) => b.providerEarningsCredited)
        .reduce((sum, b) => sum + b.totalCost * PROVIDER_SHARE_PERCENTAGE, 0);

      const totalEligible = bookings
        .filter(
          (b) =>
            b.status === "confirmed" &&
            b.paymentStatus === "paid" &&
            new Date(b.startTime) <= new Date(now - 7 * dayMs) &&
            b.providerEarningsCredited
        )
        .reduce((sum, b) => sum + b.totalCost * PROVIDER_SHARE_PERCENTAGE, 0);

      const totalPending = totalEarnings - totalWithdrawn;
      const platformProfit = totalEarnings * (1 - PROVIDER_SHARE_PERCENTAGE);

      const topStations = await Booking.aggregate([
        {
          $match: { status: "confirmed", paymentStatus: "paid" },
        },
        {
          $group: {
            _id: "$station",
            totalEarnings: { $sum: "$totalCost" },
            sessionsCount: { $sum: "$numberOfSessions" },
          },
        },
        { $sort: { totalEarnings: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "stations",
            localField: "_id",
            foreignField: "_id",
            as: "stationInfo",
          },
        },
        { $unwind: "$stationInfo" },
        {
          $project: {
            stationId: "$_id",
            stationName: "$stationInfo.name",
            totalEarnings: 1,
            sessionsCount: 1,
          },
        },
      ]);

      return res.status(200).json({
        totalEarnings,
        totalWithdrawn,
        totalPending,
        totalEligible,
        platformProfit,
        statsByPeriod: {
          last24h: recent(1),
          last7d: recent(7),
          last30d: recent(30),
        },
        topStations,
        totalBookings: bookings.length,
        totalWithdrawals: bookings.filter((b) => b.providerEarningsCredited)
          .length,
      });
    } catch (err) {
      console.error("Admin earnings summary error:", err);
      return res.status(500).json({ message: "Server Error" });
    }
  }
);

export default router;
