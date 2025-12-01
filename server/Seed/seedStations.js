import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import Station from "../models/stationsModel.js";
import User from "../models/usersModel.js";
import { CHARGER_TYPE } from "../helpers/constants.js";
import { faker } from "@faker-js/faker";

const LAT_MIN = 20.1;
const LAT_MAX = 24.7;
const LNG_MIN = 68.1;
const LNG_MAX = 74.4;

const getRandomCoordinate = (min, max) =>
  +(Math.random() * (max - min) + min).toFixed(6);

const randomCoordinates = () => [
  getRandomCoordinate(LNG_MIN, LNG_MAX),
  getRandomCoordinate(LAT_MIN, LAT_MAX),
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


export const addStationsForProviders = async (
  providerIds = [],
  countPerProvider = 1
) => {
  let shouldDisconnect = false;

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(process.env.MONGO_URL, { dbName: "eVoltzo" });
    shouldDisconnect = true;
    console.log("Connected to MongoDB in Station seed file.");
  }

  const providers =
    Array.isArray(providerIds) && providerIds.length > 0
      ? providerIds
      : [(await User.findOne({ role: "provider" }))._id];

  const allStations = [];

  for (const providerId of providers) {
    for (let i = 0; i < countPerProvider; i++) {
      const { city, state } = cities[Math.floor(Math.random() * cities.length)];

      const station = await Station.create({
        name: `Station ${faker.company.name()}`,
        description: faker.lorem.sentence(),
        location: {
          type: "Point",
          address: faker.location.streetAddress(),
          coordinates: randomCoordinates(),
          city,
          state,
          zip: faker.location.zipCode("######"),
        },
        chargerType:
          CHARGER_TYPE[Math.floor(Math.random() * CHARGER_TYPE.length)],
        availability: {
          from: "07:00",
          to: "22:00",
          days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        },
        pricePerSession: faker.number.int({ min: 5, max: 20 }),
        owner: providerId,
        isVerified: true,
      });

      await User.findByIdAndUpdate(providerId, {
        $push: { stations: station._id },
      });

      allStations.push(station);
      console.log(`Station '${station.name}' added for provider ${providerId}`);
    }
  }

  if (shouldDisconnect) {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }

  return allStations;
};
