export const ROLES = {
  USER: "user",
  PROVIDER: "provider",
  ADMIN: "admin",
};

export const PROFILE_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
};

export const VALID_VEHICLES = [
  "sedan",
  "suv",
  "hatchback",
  "pickup",
  "van",
  "coupe",
  "convertible",
  "motorcycle",
  "truck",
  "bus",
  "other",
];

export const CHARGER_TYPE = ["Level 1", "Level 2", "DC Fast"];
// const AVAILABLE_SESSION_TYPE = ["15m", "30m", "45m", "1h"];

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const MAX_SESSIONS_LIMIT = 8; // Max number of sessions allowed for booking at one time

export const SORT_OPTIONS = [
  { label: "Distance", value: "distance" },
  { label: "Price", value: "price" },
  { label: "Rating", value: "rating" },
];

export const ORDER_OPTIONS = [
  { label: "Ascending", value: "asc" },
  { label: "Descending", value: "desc" },
];

export const CHARGER_TYPE_OPTIONS = [
  { label: "All", value: "" },
  { label: "Level 1", value: "Level 1" },
  { label: "Level 2", value: "Level 2" },
  { label: "DC Fast", value: "DC Fast" },
];

export const DEFAULT_FILTERS = {
  sortBy: "distance",
  orderBy: "asc",
  ratingFilter: 0,
  chargerTypeFilter: "",
  range: 20,
};
