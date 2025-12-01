import { body } from "express-validator";
import Booking from "../models/bookingsModel.js";
import Station from "../models/stationsModel.js";
import { SESSION_MINUTES } from "../models/bookingsModel.js";
import { InternalServerError } from "../helpers/errors.js";
import stripe from "../config/stripe.js";

// CREATE
export const createBooking = async (req, res) => {
  try {
    const {
      user,
      station,
      startTime,
      numberOfSessions,
      stripePaymentId,
      vehicleRegNumber,
      status, // optional
      paymentStatus, // optional
    } = req.body;

    const booking = new Booking({
      user,
      vehicleRegNumber,
      station,
      startTime,
      numberOfSessions,
      stripePaymentId,
      status,
      paymentStatus,
    });

    await booking.save(); // trigger pre-save and post-save
    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// READ - All
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate("user station");
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// READ - One by ID
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate(
      "user station"
    );
    if (!booking) return res.status(404).json({ error: "Booking not found" });
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE
export const updateBooking = async (req, res) => {
  try {
    const {
      user,
      station,
      startTime,
      numberOfSessions,
      stripePaymentId,
      status,
      paymentStatus,
      vehicleRegNumber,
    } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    // Update only if the fields are provided
    if (user) booking.user = user;
    if (station) booking.station = station;
    if (startTime) booking.startTime = startTime;
    if (numberOfSessions) booking.numberOfSessions = numberOfSessions;
    if (stripePaymentId !== undefined)
      booking.stripePaymentId = stripePaymentId;
    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;
    if (vehicleRegNumber) booking.vehicleRegNumber = vehicleRegNumber;

    // trigger pre('save') middleware to recalculate endTime and totalCost
    await booking.save();

    res.status(200).json(booking);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE
export const deleteBooking = async (req, res) => {
  try {
    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Booking not found" });
    res.status(200).json({ message: "Booking deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

//Specific version of updateBooking, which changes the start and end time
//without changing the number of sessions.
export const moveBooking = async (req, res) => {
  const id = req.params.id;
  const { startTime } = req.body; //Only takes in the start time

  let booking = await Booking.findById(id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });

  //Time checking
  try {
    let duration_in_ms = booking.numberOfSessions * SESSION_MINUTES * 60 * 1000;
    let endTime = new Date(startTime.getTime() + duration_in_ms);

    let now = new Date();
    if (startTime < now) throw `Booking cannot start in the past`;

    let overlaps = await Booking.find({
      //Find bookings that are:
      _id: { $ne: id }, //Any booking that is not this booking
      station: booking.station, //In the same station as this booking
      status: { $ne: "cancelled" }, //Not cancelled
      $or: [
        //That overlap:
        {
          $and: [
            { startTime: { $lt: endTime } },
            { endTime: { $gte: endTime } },
          ],
        }, //Right
        {
          $and: [
            { startTime: { $lte: startTime } },
            { endTime: { $gt: startTime } },
          ],
        }, //Left
        {
          $and: [
            { startTime: { $lte: startTime } },
            { endTime: { $gte: endTime } },
          ],
        }, //Engulfed
      ],
    });

    if (overlaps.length !== 0) {
      console.error(overlaps);
      console.error(startTime);
      console.error(endTime);
      throw `Cannot move booking to ${startTime.toUTCString()} - conflict with another booking`;
    }
  } catch (e) {
    return res.status(409).json({ error: e });
  }

  try {
    booking.startTime = startTime;
    await booking.save();
  } catch (e) {
    return res.status(500).json({ error: "Internal Server Error" });
  }

  let bres = Object.assign({}, booking._doc);
  delete bres.createdAt;
  delete bres.updatedAt;
  return res.status(200).json(bres);
};

//Check into a booking slot, setting the "status" field to "inProgress".
export const checkInBooking = async (req, res) => {
  const id = req.params.id;

  let booking = await Booking.findById(id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });

  //Verification
  try {
    let now = new Date();

    let hour = 1000 * 60 * 60;
    if (new Date(now.getTime() + hour) < booking.startTime)
      throw `Cannot check-in more than an hour prior to the booking date`;

    if (now > booking.endTime || booking.status === "completed")
      throw `Booking has already ended`;

    if (booking.status === "inProgress") throw `Booking is already in progress`;
    if (booking.status !== "confirmed")
      //pending, cancelled
      throw `Cannot check-in ${booking.status} booking`;
  } catch (e) {
    return res.status(400).json({ error: e });
  }

  try {
    booking.status = "inProgress";
    await booking.save();
  } catch (e) {
    return res.status(500).json({ error: "Internal Server Error" });
  }

  let bres = Object.assign({}, booking._doc);
  delete bres.createdAt;
  delete bres.updatedAt;
  return res.status(200).json(bres);
};

//Set a booking's status to "cancelled", refunding the transaction.
export const cancelBooking = async (req, res) => {
  const id = req.params.id;

  let booking = await Booking.findById(id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });

  //Verification
  try {
    let now = new Date();

    if (now > booking.endTime || booking.status === "completed")
      throw `Booking has already ended`;
    if (booking.status === "inProgress")
      throw `Cannot cancel booking in progress`;
    if (booking.status === "cancelled") throw `Booking was already cancelled`;
  } catch (e) {
    return res.status(400).json({ error: e });
  }

  try {
    booking.status = "cancelled";
    await booking.save();
  } catch (e) {
    return res.status(500).json({ error: "Internal Server Error" });
  }

  let bres = Object.assign({}, booking._doc);
  delete bres.createdAt;
  delete bres.updatedAt;
  return res.status(200).json(bres);
};

//Set a booking's status to "confirmed", while ensuring that it was paid for
//via the Stripe API on the client side.
//TODO: MAKE THIS MORE DYNAMIC - WORK WITH DIFFERENT STRIPE STATUSES!!!!!!!!!!!!!!!!!!!
export const confirmBooking = async (req, res) => {
  const id = req.params.id;
  const {stripePaymentId} = req.body;

  let booking = await Booking.findById(id);
  if (!booking)
    return res.status(404).json({error: "Booking not found"});

  //Get intent
  let intent;
  try {
    intent = await stripe.paymentIntents.retrieve(stripePaymentId);
  } catch (e) {
    return res.status(404).json({error: e});
  }

  //Verification (booking)
  try {
    let now = new Date();

    if (now > booking.endTime || booking.status === "completed")
      throw `Booking has already ended`;
    if (booking.status === "cancelled")
      throw `Cannot confirm cancelled booking`;
    if (booking.status !== "pending") //Either confirmed or inProgress
      throw `Booking was already confirmed`;

    if (booking.stripePaymentId !== stripePaymentId) {
      console.log(booking);
      throw `Invalid payment ID for booking`;
    }
  } catch (e) {
    return res.status(400).json({error: e});
  }

  //Verification (intent)
  if (intent.status !== "succeeded") {
    console.error(intent);
    return res.status(402).json({status: intent.status});
  }

  try {
    booking.status = "confirmed";
    booking.paymentStatus = "paid";
    await booking.save();
  } catch (e) {
    console.error(e);
    return res.status(500).json({error: "Internal Server Error"});
  }

  let bres = Object.assign({}, booking._doc);
  delete bres.createdAt;
  delete bres.updatedAt;
  return res.status(200).json(bres);
};

export const getPaginatedBookingsByStation = async ({
  stationId,
  page,
  limit,
  sortField,
  sortOrder,
}) => {
  try {
    const skip = (page - 1) * limit;
    const [results, total] = await Promise.all([
      Booking.find({ station: stationId })
        .populate({ path: "user", select: "firstName lastName email" })
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),

      Booking.countDocuments({ station: stationId }),
    ]);

    return {
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      results,
    };
  } catch (error) {
    throw new InternalServerError("Database error during booking pagination");
  }
};
