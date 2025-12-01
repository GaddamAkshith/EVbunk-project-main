const NODE_ENV = {
  DEV: "development",
  PROD: "production",
};

const MONGO_COLLECTIONS = {
  USERS: "users",
  SESSIONS: "sessions",
};

const ROLES = {
  USER: "user",
  PROVIDER: "provider",
  ADMIN: "admin",
};

const PROFILE_STATUS = {
  APPROVED: "approved",
  PENDING: "pending",
  REJECTED: "rejected",
};

const CHARGER_TYPE = ["Level 1", "Level 2", "DC Fast"];
// const AVAILABLE_SESSION_TYPE = ["15m", "30m", "45m", "1h"];

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const PROVIDER_SHARE_PERCENTAGE = 0.9;

const DEFAULT_VEHICLE = "sedan"; //For user signup

export {
  NODE_ENV,
  MONGO_COLLECTIONS,
  ROLES,
  PROFILE_STATUS,
  CHARGER_TYPE,
  DAYS,
  MONTHS,
  PROVIDER_SHARE_PERCENTAGE,
  DEFAULT_VEHICLE,
};
