import express from "express";
import { bookingFunctions } from "../data/index.js";
import validateRequest from "../middleware/validateRequest.js";
import {
  createBookingValidation,
  moveBookingValidation,
  confirmBookingValidation,
  updateBookingValidation,
  validateBookingId,
} from "../helpers/bookingValidation.js";

import {
  HTTP_STATUS,
  DEFAULT_PAGE_LIMIT,
  SORT_FIELDS,
  DEFAULT_SORT,
  SORT_ORDERS,
} from "../constants/common.js";

import { validationMethods } from "../helpers/validations.js";

const router = express.Router();

/* ------------------------ CREATE A BOOKING ------------------------ */
router.post(
  "/",
  createBookingValidation(),
  validateRequest,
  bookingFunctions.createBooking
);

/* ------------------------ GET ALL BOOKINGS ------------------------ */
router.get("/", bookingFunctions.getAllBookings);

/* ------------------------ GET BOOKING BY ID ------------------------ */
router.get("/:id", validateBookingId, bookingFunctions.getBookingById);

/* ------------------------ CHECK-IN BOOKING ------------------------ */
router.post(
  "/checkin/:id",
  validateBookingId,
  validateRequest,
  bookingFunctions.checkInBooking
);

/* ------------------------ CANCEL BOOKING ------------------------ */
router.post(
  "/cancel/:id",
  validateBookingId,
  validateRequest,
  bookingFunctions.cancelBooking
);

/* ------------------------ CONFIRM BOOKING ------------------------ */
router.post(
  "/confirm/:id",
  validateBookingId,
  confirmBookingValidation(),
  validateRequest,
  bookingFunctions.confirmBooking
);

/* ------------------------ MOVE BOOKING ------------------------ */
router.patch(
  "/move/:id",
  validateBookingId,
  moveBookingValidation(),
  validateRequest,
  bookingFunctions.moveBooking
);

/* ------------------------ UPDATE BOOKING ------------------------ */
router.patch(
  "/:id",
  validateBookingId,
  updateBookingValidation(),
  validateRequest,
  bookingFunctions.updateBooking
);

/* ------------------------ DELETE BOOKING ------------------------ */
router.delete("/:id", validateBookingId, bookingFunctions.deleteBooking);

/* ------------------------ GET PAGINATED BOOKINGS BY STATION ------------------------ */
router.get("/by-station/:stationId", async (req, res) => {
  try {
    let { page, limit, sortBy, orderBy } = req.query;
    const { stationId } = req.params;

    // Validate stationId, page & limit
    try {
      validationMethods.isValidObjectId(stationId, "Station ID");
      const parsedPage = Number(page);
      const parsedLimit = Number(limit);

      validationMethods.isValidWholeNumber(parsedPage, "Page");
      validationMethods.isValidWholeNumber(parsedLimit, "Limit");

      page = parsedPage;
      limit = parsedLimit;
    } catch (validationError) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ error: validationError.message });
    }

    // Sorting settings
    sortBy = SORT_FIELDS.bookings.includes(sortBy)
      ? sortBy
      : DEFAULT_SORT.BY;

    orderBy = Object.values(SORT_ORDERS).includes(orderBy)
      ? orderBy
      : DEFAULT_SORT.ORDER;

    const sortField = sortBy;
    const sortOrder = orderBy === SORT_ORDERS.ASC ? 1 : -1;

    // Fetch paginated bookings
    const result = await bookingFunctions.getPaginatedBookingsByStation({
      stationId,
      page,
      limit,
      sortField,
      sortOrder,
    });

    return res.status(HTTP_STATUS.OK).json(result);
  } catch (error) {
    console.error("Paginated bookings error:", error);
    return res.status(error.status || HTTP_STATUS.INTERNAL_ERROR).json({
      error: error.message,
    });
  }
});

export default router;
