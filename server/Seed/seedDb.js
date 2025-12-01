import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import admin from "../config/firebaseAdmin.js";
import User from "../models/usersModel.js";
import Station from "../models/stationsModel.js";
import Booking, { SESSION_MINUTES } from "../models/bookingsModel.js";
import Review, { updateStationRating } from "../models/reviewsModel.js";
import { faker } from "@faker-js/faker";
import {
  PROVIDER_SHARE_PERCENTAGE,
  CHARGER_TYPE,
} from "../helpers/constants.js";
import { seedUserData } from "./seedUsers.js";
import { deleteAllFirebaseUsers } from "../config/deleteAllFirebaseUsers.js";
import {
  addresses,
  getCoordinatesFromAddress,
  sleep,
} from "../helpers/geocoderHelper.js";

const LAT_MIN = 20.1;
const LAT_MAX = 24.7;
const LNG_MIN = 68.1;
const LNG_MAX = 74.4;

const getRandomCoordinate = (min, max) =>
  +(Math.random() * (max - min) + min).toFixed(6);

const randomCoordinates = () => [
  getRandomCoordinate(LNG_MIN, LNG_MAX), // longitude
  getRandomCoordinate(LAT_MIN, LAT_MAX), // latitude
];

const cities = [
  { city: "Ahmedabad", state: "Gujarat" },
  { city: "Surat", state: "Gujarat" },
  { city: "Vadodara", state: "Gujarat" },
  { city: "Rajkot", state: "Gujarat" },
  { city: "Bhavnagar", state: "Gujarat" },
  { city: "Jamnagar", state: "Gujarat" },
  { city: "Junagadh", state: "Gujarat" },
  { city: "Gandhinagar", state: "Gujarat" },
  { city: "Anand", state: "Gujarat" },
  { city: "Nadiad", state: "Gujarat" }
];


const getRandomSessions = () => Math.floor(Math.random() * 8) + 1;

const seedUsers = async (userDataArray) => {
  const createdUsers = [];

  for (const userData of userDataArray) {
    const {
      email,
      password,
      firstName,
      lastName,
      role = "user",
      vehicleType = "sedan",
    } = userData;

    try {
      // const random4Digit = Math.floor(1000 + Math.random() * 9000);
      // const [local, domain] = email.split("@");
      // const modifiedEmail = `${local}+${random4Digit}@${domain}`;

      let userRecord;
      try {
        userRecord = await admin.auth().createUser({
          email,
          password,
          displayName: `${firstName} ${lastName}`,
        });
      } catch (err) {
        if (err.code === "auth/email-already-exists") {
          userRecord = await admin.auth().getUserByEmail(email);
          console.warn(`Firebase user already exists: ${email}`);
        } else {
          throw err;
        }
      }

      const firebaseUID = userRecord.uid;
      const userDoc = await User.findOneAndUpdate(
        { firebaseUID },
        {
          email,
          firebaseUID,
          firstName,
          lastName,
          role,
          profileStatus: role === "provider" ? "approved" : "approved",
          vehicleType,
        },
        { new: true, upsert: true }
      );

      createdUsers.push(userDoc);
      console.log(`${role} user created: ${email} (UID: ${firebaseUID})`);
    } catch (err) {
      console.error(`Failed to create user ${email}:`, err.message || err);
    }
  }

  return createdUsers;
};

const addStationsForProviders = async (providers, countPerProvider = 2) => {
  const stations = [];
  let addressIndex = 0;

  for (const provider of providers) {
    for (let i = 0; i < countPerProvider; i++) {
      if (addressIndex >= addresses.length) {
        console.warn("Reusing addresses.");
        addressIndex = 0;
      }

      const address = addresses[addressIndex++];
      const rawCoordinates = await getCoordinatesFromAddress(address); // [lng, lat]
      const coordinates = [rawCoordinates[1], rawCoordinates[0]]; // [lat, lng]
      await sleep(1000); // Pause to avoid rate-limiting

      // Skip station creation if default fallback coordinates are returned
      if (coordinates[1] === -74.0 && coordinates[0] === 40.7) {
        console.warn(
          `Skipping station creation for: ${address} (geocoding failed)`
        );
        continue;
      }

      const [street, city, stateZip] = address.split(",");
      const state = stateZip.trim().split(" ")[0];
      const zip = stateZip.trim().split(" ")[1] || "10001";

      const station = await Station.create({
        name: `Station ${faker.company.name()}`,
        description: faker.lorem.sentence(),
        location: {
          type: "Point",
          address: street.trim(),
          coordinates,
          city: city.trim(),
          state,
          zip,
        },
        chargerType:
          CHARGER_TYPE[Math.floor(Math.random() * CHARGER_TYPE.length)],
        availability: {
          from: "07:00",
          to: "22:00",
          days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        },
        pricePerSession: faker.number.int({ min: 5, max: 20 }),
        owner: provider._id,
        isVerified: true,
        images: [],
      });

      await User.findByIdAndUpdate(provider._id, {
        $push: { stations: station._id },
      });

      stations.push(station);
      console.log(`Station '${station.name}' created for ${provider.email}`);
    }
  }

  return stations;
};

export const seedFlexibleBookings = async (user, station, count = 20) => {
  const now = new Date();
  const createdBookings = [];

  for (let i = 0; i < count; i++) {
    let attempts = 0;
    let created = false;

    while (attempts < 5 && !created) {
      try {
        const currentYear = now.getFullYear();
        const novStart = new Date(currentYear, 10, 1); // Nov 1
        const decEnd = new Date(currentYear, 11, 31); // Dec 31
        const randomTime = novStart.getTime() + Math.random() * (decEnd.getTime() - novStart.getTime());
        const startTime = new Date(randomTime);
        const randomHour = Math.floor(Math.random() * 12) + 8; // 8 AM to 8 PM
        startTime.setHours(randomHour, 0, 0, 0);

        const numberOfSessions = getRandomSessions();
        const totalCost = station.pricePerSession * numberOfSessions;
        const endTime = new Date(
          startTime.getTime() + SESSION_MINUTES * numberOfSessions * 60 * 1000
        );

        const conflict = await Booking.findOne({
          station: station._id,
          status: { $in: ["confirmed", "inProgress", "completed"] },
          startTime: { $lt: endTime },
          endTime: { $gt: startTime },
        });

        if (conflict) {
          attempts++;
          continue;
        }

        const status = startTime < now ? "completed" : "confirmed";

        const booking = await Booking.create({
          user: user._id,
          vehicleRegNumber: `EV-${Math.floor(1000 + Math.random() * 9000)}`,
          station: station._id,
          startTime,
          endTime,
          numberOfSessions,
          totalCost,
          status,
          paymentStatus: "paid",
          stripePaymentId: `seed-stripe-${Date.now()}-${i}`,
          providerEarningsCredited: true,
          createdAt: startTime,
          updatedAt: startTime,
        });

        await User.findByIdAndUpdate(station.owner, {
          $inc: { totalEarnings: totalCost * PROVIDER_SHARE_PERCENTAGE },
          $push: {
            pendingEarnings: {
              amount: totalCost * PROVIDER_SHARE_PERCENTAGE,
              station: station._id,
              booking: booking._id,
              dateEarned: startTime,
            },
          },
        });

        station.bookings.push(booking._id);
        createdBookings.push(booking);
        created = true;
      } catch (err) {
        console.error(
          ` Failed booking #${i + 1} (attempt ${attempts + 1}):`,
          err.message
        );
        attempts++;
      }
    }
  }

  // Add a booking 15–30 minutes from now (if no conflict)
  try {
    const soonStart = new Date(now.getTime() + 15 * 60 * 1000); // 15 mins from now
    soonStart.setSeconds(0, 0);
    const sessions = getRandomSessions();
    const totalCost = station.pricePerSession * sessions;
    const soonEnd = new Date(
      soonStart.getTime() + SESSION_MINUTES * sessions * 60 * 1000
    );

    const conflict = await Booking.findOne({
      station: station._id,
      status: { $in: ["confirmed", "inProgress", "completed"] },
      startTime: { $lt: soonEnd },
      endTime: { $gt: soonStart },
    });

    if (!conflict) {
      const booking = await Booking.create({
        user: user._id,
        vehicleRegNumber: `EV-${Math.floor(1000 + Math.random() * 9000)}`,
        station: station._id,
        startTime: soonStart,
        endTime: soonEnd,
        numberOfSessions: sessions,
        totalCost,
        status: "confirmed",
        paymentStatus: "paid",
        stripePaymentId: `seed-stripe-${Date.now()}-soon`,
        providerEarningsCredited: true,
        createdAt: soonStart,
        updatedAt: soonStart,
      });

      await User.findByIdAndUpdate(station.owner, {
        $inc: { totalEarnings: totalCost * PROVIDER_SHARE_PERCENTAGE },
        $push: {
          pendingEarnings: {
            amount: totalCost * PROVIDER_SHARE_PERCENTAGE,
            station: station._id,
            booking: booking._id,
            dateEarned: soonStart,
          },
        },
      });

      station.bookings.push(booking._id);
      createdBookings.push(booking);
      console.log(
        `Booking created for next 30 mins at ${soonStart.toISOString()}`
      );
    } else {
      console.warn(
        "Could not create booking in next 30 mins – time slot conflicted."
      );
    }
  } catch (err) {
    console.error("Failed to create booking in next 30 mins:", err.message);
  }

  await station.save();
  return createdBookings;
};

const seedReview = async (station, user) => {
  const existingReview = await Review.findOne({
    user: user._id,
    station: station._id,
  });
  if (existingReview) return;

  const existingBooking = await Booking.findOne({
    user: user._id,
    station: station._id,
    status: "confirmed",
  }).sort({ startTime: -1 });

  if (!existingBooking) return;

  const review = new Review({
    user: user._id,
    station: station._id,
    rating: Math.ceil(Math.random() * 5),
    comment: faker.lorem.sentence(),
    booking: existingBooking._id,
  });

  await review.save();
  await updateStationRating(station._id, review._id);
  console.log(`Review by ${user.email} added for station ${station.name}`);
};

const runSeed = async () => {
  await mongoose.connect(process.env.MONGO_URL, { dbName: "eVoltzo" });
  console.log("Connected to MongoDB");

  await Station.collection.createIndex({ location: "2dsphere" });
  console.log("2dsphere index created on 'location' field.");

  // Clear Firebase users
  await deleteAllFirebaseUsers();

  // clear the database
  await Promise.all([
    mongoose.connection.collection("users").deleteMany({}),
    mongoose.connection.collection("stations").deleteMany({}),
    mongoose.connection.collection("bookings").deleteMany({}),
    mongoose.connection.collection("reviews").deleteMany({}),
  ]);

  const seedUserArray = seedUserData;

  const allUsers = await seedUsers(seedUserArray);
  const providers = allUsers.filter((u) => u.role === "provider");
  const users = allUsers.filter((u) => u.role === "user");

  const stations = await addStationsForProviders(providers, 3); // 3 Stations per provider

  const allBookings = [];

  for (const user of users) {
    const randomStations = faker.helpers.arrayElements(stations, 10); // Pick 10 random stations for bookings

    for (const station of randomStations) {
      const bookings = await seedFlexibleBookings(user, station, 20);
      allBookings.push(...bookings);
    }
  }

  for (const booking of allBookings) {
    const user = users.find((u) => u._id.equals(booking.user));
    const station = stations.find((s) => s._id.equals(booking.station));
    if (user && station) {
      await seedReview(station, user);
    }
  }

  await mongoose.disconnect();
  console.log("Disconnected from MongoDB");
};

runSeed()
  .then(() => console.log("Seeding completed."))
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
