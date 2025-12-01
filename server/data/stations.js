import { metersToMiles, secToTime } from "../helpers/stationValidation.js";
import Station from "../models/stationsModel.js";
import Booking from "../models/bookingsModel.js";
import Review from "../models/reviewsModel.js";

import User from "../models/usersModel.js";
import axios from "axios";
import { getDayNameLocal } from "../helpers/stationHelpers.js";
import { deleteImage, uploadAllToCloud } from "../helpers/cloudinary.js";
import { validationMethods } from "../helpers/validations.js";

import { MILES_METER_RATIO } from "../constants/common.js";

export const getAllStations = async (req, res) => {
  try {
    const stations = await Station.find();
    res.status(200).json(stations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getStationById = async (req, res) => {
  try {
    const skipBookings = req.query.skipBookings === "true";
    const station = await Station.findById(req.params.id).populate(
      "owner reviews"
    );
    if (!skipBookings) {
      station.bookings = await Booking.find({
        station: req.params.id,
      }).populate("user station");
    }
    if (!station) return res.status(404).json({ error: "Station not found" });
    res.status(200).json(station);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getStationsByOwnerId = async (req, res) => {
  try {
    const stations = await Station.find({ owner: req.params.id }).populate([
      { path: "owner" },
      { path: "reviews" },
    ]);
    if (!stations)
      return res.status(404).json({ error: "No Stations for given Owner ID" });

    const stationsWithBookings = await Promise.all(
      stations.map(async (station) => {
        const bookings = await Booking.find({
          station: station._id,
        }).populate("user");
        return {
          ...station.toObject(),
          bookings,
        };
      })
    );

    res.status(200).json(stationsWithBookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createStations = async (req, res) => {
  try {
    console.log("Creating station with data:", req.body);
    const {
      name,
      description,
      location,
      chargerType,
      availability,
      pricePerSession,
      owner,
      isActive,
      images,
    } = req.body;

    // const imageUrls = req?.files?.map((file) => file.path);
    let imageUrls = [];
    if (images && Array.isArray(images) && images.length > 0) {
      try {
        imageUrls = await uploadAllToCloud(
          images,
          `${name.replace(/ /g, "_")}_${owner}`
        );
      } catch (uploadError) {
        console.log("Image upload failed, proceeding without images:", uploadError.message);
        // Continue without images if upload fails
      }
    }

    const station = new Station({
      name,
      description,
      location,
      chargerType,
      availability,
      pricePerSession,
      owner,
      isActive,
      bookings: [],
      reviews: [],
      images: imageUrls || [],
    });

    let createdStation = await station.save();
    const user = await User.findById(owner);

    if (!user) {
      throw new Error("Owner not found");
    }

    user.stations.push(createdStation.id);

    await user.save();
    res.status(201).json(station);
  } catch (error) {
    console.error("Error saving station:", error);
    res.status(400).json({ error: error.message });
  }
};

export const createStationHelper = async ({
  name,
  description,
  location,
  chargerType,
  availability,
  pricePerSession,
  owner,
  images = [],
  isActive = true,
}) => {
  const imageUrls = images.length
    ? await uploadAllToCloud(images, `${name.replace(/ /g, "_")}_${owner}`)
    : [];

  const station = new Station({
    name,
    description,
    location,
    chargerType,
    availability,
    pricePerSession,
    owner,
    isActive,
    bookings: [],
    reviews: [],
    images: imageUrls,
  });

  const createdStation = await station.save();

  const user = await User.findById(owner);
  if (!user) throw new Error("Owner not found");

  user.stations.push(createdStation.id);
  await user.save();

  return createdStation;
};
// export const getNearestStations = async (req, res) => {
//   try {
//     const { lat, lon } = req.body;

//     let allStations = await Station.find({
//       isActive: true,
//       location: {
//         $near: {
//           $geometry: {
//             type: "Point",
//             coordinates: [lat, lon],
//           },
//           $maxDistance: 20000,
//         },
//       },
//     })
//       .lean()
//       .populate("reviews");

//     if (!allStations) {
//       throw new Error("No charge stations in nearby area!");
//     }

//     let finalStationArray = [];

//     try {
//       await Promise.all(
//         allStations.map(async (station) => {
//           let ors_url = `${process.env.ORS_BASE_URL}directions/driving-car?api_key=${process.env.ORS_API_KEY}&start=${lon},${lat}&end=${station.location.coordinates[1]},${station.location.coordinates[0]}`;

//           const routingData = await axios.get(ors_url);

//           const feature = routingData.data.features[0];
//           let direaction = feature.geometry.coordinates;
//           const time_dist = feature.properties.summary;

//           direaction = direaction.map(([lng, lat]) => [lat, lng]);

//           finalStationArray.push({
//             ...station,
//             distance: metersToMiles(time_dist.distance),
//             duration: secToTime(time_dist.duration),
//             route: direaction,
//             direactions: feature.properties.segments,
//           });
//         })
//       );
//     } catch (error) {
//       console.log("Error in OSRM API", error.message);
//       throw new Error("Routing data is not available!");
//     }

//     // This is with OSRM, but api is too limited so trying another one
//     // try {
//     //   await Promise.all(
//     //     allStations.map(async (station) => {
//     //       console.log("OSRM called", station);

//     //       let osrmUrl =
//     //         process.env.OSRM_BASE_URL +
//     //         `driving/${lon},${lat};${station.location.coordinates[1]},${station.location.coordinates[0]}?overview=full&geometries=geojson`;

//     //       let routingData = await axios.get(osrmUrl);

//     //       finalStationArray.push({
//     //         ...station,
//     //         distance: metersToMiles(routingData.data.routes[0].distance),
//     //         duration: secToTime(routingData.data.routes[0].duration),
//     //         route: routingData.data.routes[0].geometry.coordinates,
//     //       });
//     //     })
//     //   );
//     // } catch (error) {
//     //   console.log("Error in OSRM API", error.message);
//     //   throw new Error("Routing data is not available!");
//     // }
//     return finalStationArray;
//   } catch (error) {
//     throw error.message;
//   }
// };

export const getNearestStations = async (req) => {
  const {
    lat,
    lon,
    sortBy = "distance",
    orderBy = "asc",
    range = 50,
    rating = 0,
    chargerType = "",
  } = req.body;

  const latNum = parseFloat(lat);
  const lonNum = parseFloat(lon);
  const rangeMiles = Math.min(Math.max(Number(range), 5), 50);
  const rangeMeters = rangeMiles * MILES_METER_RATIO;

  let allStations = await Station.find({
    isActive: true,
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [latNum, lonNum],
        },
        $maxDistance: rangeMeters,
      },
    },
  })
    .lean()
    .populate("reviews");

  if (!allStations || allStations.length === 0) return [];

  let finalStationArray = [];

  await Promise.all(
    allStations.map(async (station) => {
      try {
        const ors_url = `${process.env.ORS_BASE_URL}directions/driving-car?api_key=${process.env.ORS_API_KEY}&start=${lon},${lat}&end=${station.location.coordinates[1]},${station.location.coordinates[0]}`;
        const routingData = await axios.get(ors_url);
        const feature = routingData.data.features[0];

        const routeCoords = feature.geometry.coordinates.map(([lng, lat]) => [
          lat,
          lng,
        ]);
        const { distance, duration } = feature.properties.summary;

        const avgRating =
          station.reviews?.length > 0
            ? station.reviews.reduce((sum, r) => sum + r.rating, 0) /
              station.reviews.length
            : 0;

        finalStationArray.push({
          _id: station._id,
          name: station.name,
          description: station.description,
          location: station.location,
          chargerType: station.chargerType,
          availability: station.availability,
          pricePerSession: station.pricePerSession,
          isOccupied: station.isOccupied,
          isActive: station.isActive,
          images: station.images,
          avgRating: parseFloat(avgRating.toFixed(1)),
          reviews: station.reviews,
          distance: parseFloat(metersToMiles(distance)),
          duration: secToTime(duration),
          route: routeCoords,
          directions: feature.properties.segments,
        });
      } catch (error) {
        console.log("Error in OSRM API", error.message);
        // throw new Error("Routing data is not available!");
      }
    })
  );

  // ✅ Apply additional filters now
  finalStationArray = finalStationArray.filter((station) => {
    const meetsRating = station.avgRating >= Number(rating);
    const meetsCharger =
      chargerType === "" || station.chargerType === chargerType;
    return meetsRating && meetsCharger;
  });

  // ✅ Sorting logic
  const validSortFields = {
    distance: (s) => s.distance,
    price: (s) => s.pricePerSession,
    rating: (s) => s.avgRating,
  };

  const sortAccessor = validSortFields[sortBy] || validSortFields.distance;

  finalStationArray.sort((a, b) => {
    const aVal = sortAccessor(a) ?? 0;
    const bVal = sortAccessor(b) ?? 0;
    return orderBy === "desc" ? bVal - aVal : aVal - bVal;
  });

  return finalStationArray;
};

const SESSION_MINUTES = 15;
const BLOCK_MS = SESSION_MINUTES * 60 * 1000;

// export const getAvailableSlots = async (req, res) => {
//   const { stationId } = req.params;
//   const { date } = req.query;

//   try {
//     const station = await Station.findById(stationId);
//     if (!station) {
//       return res.status(404).json({ message: "Station not found" });
//     }

//     const { from, to, days } = station.availability;

//     const dayName = getDayNameLocal(date);
//     if (!days.includes(dayName)) {
//       return res.json([]); // Station is closed that day
//     }

//     const startOfDay = new Date(`${date}T${from}`);
//     const endOfDay = new Date(`${date}T${to}`);

//     // Fetch bookings overlapping with this date
//     const bookings = await Booking.find({
//       station: stationId,
//       startTime: { $gte: startOfDay, $lt: endOfDay },
//     });

//     const reservedTimes = bookings.map((b) => ({
//       start: new Date(b.startTime),
//       end: new Date(b.endTime),
//     }));

//     // Generate available time slots
//     const slots = [];
//     let current = new Date(startOfDay);

//     while (current < endOfDay) {
//       const slotEnd = new Date(current.getTime() + SESSION_MINUTES * 60000);

//       const isReserved = reservedTimes.some(
//         ({ start, end }) =>
//           (current >= start && current < end) ||
//           (slotEnd > start && slotEnd <= end) ||
//           (current <= start && slotEnd >= end)
//       );

//       if (!isReserved && slotEnd <= endOfDay) {
//         slots.push({
//           start: current.toTimeString().slice(0, 5),
//           end: slotEnd.toTimeString().slice(0, 5),
//         });
//       }

//       current = new Date(current.getTime() + SESSION_MINUTES * 60000);
//     }

//     res.json({
//       slots,
//       reserved: reservedTimes.map(({ start, end }) => ({
//         start: start.toISOString(),
//         end: end.toISOString(),
//       })),
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

export const getAvailableSlots = async (req, res) => {
  const { stationId } = req.params;
  let { date } = req.query;

  console.log(`getAvailableSlots called with stationId: ${stationId} and date: ${date}`);

  try {
    const station = await Station.findById(stationId);
    if (!station) {
      console.error(`Station not found for id ${stationId}`);
      return res.status(404).json({ message: "Station not found" });
    }

    // Check that the requested date is within the next 30 days
    const requestedDate = new Date(date + "T00:00:00"); //Parse as local
    const today = new Date();
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 30);

    // Strip time from today and maxDate
    today.setHours(0, 0, 0, 0);
    maxDate.setHours(23, 59, 59, 999);

    if (
      isNaN(requestedDate.getTime()) ||
      requestedDate < today ||
      requestedDate > maxDate
    ) {
      console.error(`Invalid date ${date}: must be within next 30 days.`);
      return res
        .status(400)
        .json({ message: "Date must be within the next 30 days." });
    }

    const { from, to, days } = station.availability;
    const dayName = getDayNameLocal(date);
    console.log("Formatted dayName in data function:", dayName);

    if (!days.includes(dayName)) {
      return res.json([]); // Station is closed that day
    }

    let startOfDay = new Date(`${date}T${from}`); //From local
    let now = new Date();
    //We don't want users making bookings in the past
    if (now > startOfDay) startOfDay = now;

    const endOfDay = new Date(`${date}T${to}`); //From local

    console.log(startOfDay.toLocaleString());
    console.log(endOfDay.toLocaleString());

    const bookings = await Booking.find({
      station: stationId,
      startTime: { $gte: startOfDay, $lt: endOfDay },
    });

    const reservedTimes = bookings.map((b) => ({
      start: new Date(b.startTime),
      end: new Date(b.endTime),
    }));

    const slots = [];
    let current = new Date(startOfDay);

    //Align the current time to the next time-block boundary
    let to_next_block =
      BLOCK_MS - ((current.getTime() - requestedDate.getTime()) % BLOCK_MS);
    if (to_next_block < BLOCK_MS)
      current = new Date(current.getTime() + to_next_block);

    while (current < endOfDay) {
      const slotEnd = new Date(current.getTime() + SESSION_MINUTES * 60000);

      const isReserved = reservedTimes.some(
        ({ start, end }) =>
          (current >= start && current < end) ||
          (slotEnd > start && slotEnd <= end) ||
          (current <= start && slotEnd >= end)
      );

      if (!isReserved && slotEnd <= endOfDay) {
        slots.push({
          start: current.toTimeString().slice(0, 5),
          end: slotEnd.toTimeString().slice(0, 5),
        });
      }

      current = new Date(current.getTime() + SESSION_MINUTES * 60000);
    }

    res.json({
      slots,
      reserved: reservedTimes.map(({ start, end }) => ({
        start: start.toISOString(),
        end: end.toISOString(),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const checkSlotAvailability = async (req, res) => {
  try {
    const { stationId } = req.params;
    const { startTime, endTime } = req.query;

    if (!startTime || !endTime) {
      return res.status(400).json({ available: false, message: "Start and end time required" });
    }

    const station = await Station.findById(stationId);
    if (!station) {
      return res.status(404).json({ available: false, message: "Station not found" });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    // Only treat **confirmed + paid** bookings as blocking
    const overlapping = await Booking.findOne({
      station: stationId,
      status: { $in: ["confirmed", "completed"] },
      paymentStatus: "paid",
      startTime: { $lt: end },   // existing.start < new.end
      endTime: { $gt: start },   // existing.end > new.start
    });

    if (overlapping) {
      return res.json({
        available: false,
        message: "Slot is already booked. Please choose another time.",
      });
    }

    return res.json({ available: true });
  } catch (err) {
    console.error("checkSlotAvailability error:", err);
    return res.status(500).json({ available: false, message: "Server error" });
  }
};

export const deleteStation = async (req, res) => {
  try {
    req.params.stationId = validationMethods.checkId(
      req.params.stationId,
      "Delete station id"
    );

    const bookings = await Booking.find({
      station: req.params.stationId,
    });
    if (bookings.length > 0) {
      return res.status(404).json({
        deleted: false,
        message: "Cannot delete the station as it has bookings!",
      });
    }

    let deletedStation = await Station.findByIdAndDelete(req.params.stationId);

    if (!deletedStation) {
      return res
        .status(404)
        .json({ deleted: false, message: "Station not found" });
    }

    return res.status(200).json({ deleted: true, station: deleteStation });
  } catch (err) {
    console.error("Error checking slot:", err);
    return res.status(500).json({ deleted: false, message: "Server error" });
  }
};

const getIdFromUrl = (url) => {
  let partsOfUrl = url.split("/");
  let l = partsOfUrl.length;
  let lastpart = partsOfUrl[l - 1].split(".")[0];
  let imageId = `${partsOfUrl[l - 3]}/${partsOfUrl[l - 2]}/${lastpart}`;
  return imageId;
};

export const updateStation = async (req, res) => {
  try {
    req.params.stationId = validationMethods.checkId(
      req.params.stationId,
      "Update station id"
    );
    const {
      name,
      description,
      location,
      chargerType,
      availability,
      pricePerSession,
      owner,
      isActive,
      images,
      deletedImages,
      newImages,
    } = req.body;

    const bookings = await Booking.find({
      station: req.params.stationId,
    });
    if (bookings.length > 0) {
      return res.status(404).json({
        deleted: false,
        message: "Can not update the station as it have bookings!",
      });
    }

    const oldStation = await Station.findById(req.params.stationId);
    if (!oldStation) {
      return res.status(404).json({ message: "Station not found" });
    }

    let stationFinalImages = images;

    if (Array.isArray(deletedImages) && deletedImages.length !== 0) {
      stationFinalImages = stationFinalImages.filter((imgUrl) => {
        let imgId = getIdFromUrl(imgUrl);
        return !deletedImages.includes(imgId);
      });
      await deleteImage(deletedImages);
    }

    if (Array.isArray(newImages) && newImages.length !== 0) {
      try {
        let imageUrls = await uploadAllToCloud(
          newImages,
          `${name.replace(/ /g, "_")}_${owner}`
        );
        stationFinalImages = [...stationFinalImages, ...imageUrls];
      } catch (uploadError) {
        console.log("Image upload failed, proceeding without new images:", uploadError.message);
        // Continue without new images if upload fails
      }
    }

    // console.log(stationFinalImages);

    const station = await Station.findByIdAndUpdate(
      req.params.stationId,
      {
        name,
        description,
        location: { ...location, type: "Point" },
        chargerType,
        availability,
        pricePerSession,
        owner,
        isActive,
        bookings: [],
        reviews: [],
        images:
          stationFinalImages &&
          Array.isArray(stationFinalImages) &&
          stationFinalImages.length !== 0
            ? stationFinalImages
            : [],
      },
      { new: true, overwrite: true, runValidators: true }
    );

    if (!station) {
      return res.status(404).json({ error: "Station not found" });
    }

    res.status(201).json(station);
  } catch (error) {
    console.log(error);

    res.status(400).json({ error: error.message });
  }
};

export const toggleActive = async (req, res) => {
  try {
    req.params.stationId = validationMethods.checkId(
      req.params.stationId,
      "Delet station id"
    );

    const oldStation = await Station.findById(req.params.stationId);
    if (!oldStation) {
      return res.status(404).json({ message: "Station not found" });
    }

    oldStation.isActive = !oldStation.isActive;

    await oldStation.save();

    return res
      .status(200)
      .json({ message: "Status toggled", isActive: oldStation.isActive });
  } catch (err) {
    console.error("Error checking toggle:", err);
    return res.status(500).json({ deleted: false, message: "Server error" });
  }
};

export const getReviews = async (req, res) => {
  const { stationId } = req.params;

  try {
    const foundStation = await Station.findById(stationId);

    if (!foundStation) {
      throw new Error("Station Not Found");
    }

    const reviews = await Review.find({ station: stationId }).populate("user");

    res.status(201).json({
      station: { _id: foundStation._id, name: foundStation.name },
      reviews: reviews,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const createReview = async (req, res) => {
  const { user, rating, comment } = req.body;

  const { stationId } = req.params;

  try {
    const foundStation = await Station.findById(stationId);
    const station = foundStation._id;

    if (!foundStation) {
      throw new Error("Station Not Found");
    }

    const foundUser = await User.findById(user);

    if (!foundUser) {
      throw new Error("User Not Found");
    }

    const review = new Review({
      user,
      station,
      rating,
      comment,
    });

    let createdReview = await review.save();
    foundStation.reviews.push(createdReview.id);
    await foundStation.save();

    res.status(201).json(createdReview);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteReview = async (req, res) => {
  const { stationId, reviewId } = req.params;

  try {
    const foundStation = await Station.findById(stationId);

    if (!foundStation) {
      throw new Error("Station Not Found");
    }

    let deletedReview = await Review.findByIdAndDelete(reviewId);

    foundStation.reviews.pull(reviewId);

    if (!deletedReview) {
      return res
        .status(404)
        .json({ deleted: false, message: "Review not found" });
    }

    return res.status(200).json({ deleted: true, review: deletedReview });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ deleted: false, message: "Server error" });
  }
};
