import authDataFunctions from "./auth.js";
import adminDataFunctions from "./admin.js";
import * as stationDataFuntions from "./stations.js";
import * as paymentDataFunctions from "./payments.js";
import * as bookingDataFunctions from "./bookings.js";
import * as userDataFunctions from "./users.js";

const authFunctions = authDataFunctions;
const adminFunctions = adminDataFunctions;
const stationFunctions = stationDataFuntions;
const paymentFunctions = paymentDataFunctions;
const bookingFunctions = bookingDataFunctions;
const userFunctions = userDataFunctions;

export {
  authFunctions,
  adminFunctions,
  stationFunctions,
  paymentFunctions,
  bookingFunctions,
  userFunctions,
};
