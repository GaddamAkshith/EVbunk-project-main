import express from "express";
import { stationFunctions } from "../data/index.js";
import {
  createStationValidation,
  deleteStationValidation,
  getNearestStationValidations,
  updateStationValidation,
  validateAvailableSlots,
  validateCheckSlotAvailability,
  validateStationId,
} from "../helpers/stationValidation.js";
import validateRequest from "../middleware/validateRequest.js";
import roleCheck from "../middleware/roleCheck.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyUserProfileExists from "../middleware/verifyUserProfileExists.js";
import clearRedis from "../middleware/clearRedis.js";
import client from "../config/redis.js";
import { validateUserId } from "../helpers/userValidation.js";
import { ROLES } from "../helpers/constants.js";

const router = express.Router();

/* ------------------------ CREATE A NEW STATION ------------------------ */
router.post(
  "/",
  verifyToken,
  verifyUserProfileExists,
  roleCheck([ROLES.PROVIDER]),
  (req, res, next) => {
    req.body.owner = req.user._id;
    next();
  },
  createStationValidation(),
  validateRequest,
  clearRedis,
  async (req, res) => {
    console.log("Incoming Station Payload:", req.body);
    try {
      await stationFunctions.createStations(req, res);
    } catch (error) {
      console.error("Station creation error:", error);
      return res.status(400).json({ message: error.message });
    }
  }
);

/* ------------------------ GET NEAREST STATIONS ------------------------ */
router.post(
  "/neareststations",
  verifyToken,
  verifyUserProfileExists,
  roleCheck([ROLES.PROVIDER, ROLES.USER]),
  getNearestStationValidations(),
  validateRequest,
  async (req, res) => {
    console.log("📡 NearestStations Request Body:", req.body);

    const {
      lat,
      lon,
      sortBy = "distance",
      orderBy = "asc",
      rating = 0,
      chargerType = "",
      range = 20,
    } = req.body;

    const redisKey = `nearest:${lat}:${lon}:${sortBy}:${orderBy}:${rating}:${chargerType || "all"}:${range}`;

    try {
      // 1️⃣ Attempt Redis Cache Read
      const cachedData = await client.get(redisKey);

      if (cachedData) {
        console.log("⚡ Using cached nearest stations");
        return res.status(200).json(JSON.parse(cachedData));
      }

      console.log("🔍 Cache miss — querying database...");

      // 2️⃣ Run DB query instead
      const nearestStations = await stationFunctions.getNearestStations(req);

      // 3️⃣ Save to cache (cache even empty list)
      await client.set(redisKey, JSON.stringify(nearestStations), {
        EX: 60 * 60, // cache for 1 hour
      });

      console.log("💾 Cached nearest stations successfully");

      return res.status(200).json(nearestStations);
    } catch (e) {
      console.error("❌ Nearest stations fetch error:", e.message);
      return res.status(500).json({ error: e.message });
    }
  }
);

/* ------------------------ ADMIN: GET ALL STATIONS ------------------------ */
router.get("/", verifyToken, verifyUserProfileExists, roleCheck([ROLES.ADMIN]), stationFunctions.getAllStations);

/* ------------------------ GET A STATION BY ID ------------------------ */
router.get("/:id", validateStationId, stationFunctions.getStationById);

/* ------------------------ GET STATIONS BY PROVIDER ------------------------ */
router.get("/owner/:id", validateUserId, stationFunctions.getStationsByOwnerId);

/* ------------------------ STATION AVAILABILITY ------------------------ */
router.get(
  "/:stationId/available-slots",
  validateAvailableSlots,
  validateRequest,
  stationFunctions.getAvailableSlots
);

router.get(
  "/:stationId/check-slot",
  validateCheckSlotAvailability,
  validateRequest,
  stationFunctions.checkSlotAvailability
);

/* ------------------------ UPDATE / DELETE STATIONS ------------------------ */
router.delete(
  "/:stationId",
  verifyToken,
  verifyUserProfileExists,
  roleCheck([ROLES.PROVIDER]),
  deleteStationValidation(),
  validateRequest,
  clearRedis,
  stationFunctions.deleteStation
);

router.put(
  "/:stationId",
  verifyToken,
  verifyUserProfileExists,
  roleCheck([ROLES.PROVIDER]),
  updateStationValidation(),
  validateRequest,
  clearRedis,
  stationFunctions.updateStation
);

router.get(
  "/active/:stationId",
  verifyToken,
  verifyUserProfileExists,
  roleCheck([ROLES.PROVIDER]),
  deleteStationValidation(),
  validateRequest,
  clearRedis,
  stationFunctions.toggleActive
);

/* ------------------------ REVIEWS ------------------------ */
router.get("/:stationId/reviews", stationFunctions.getReviews);
router.post("/:stationId/reviews", clearRedis, stationFunctions.createReview);
router.delete("/:stationId/reviews/:reviewId", clearRedis, stationFunctions.deleteReview);

export default router;
