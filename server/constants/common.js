const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
};
const DEFAULT_PAGE_LIMIT = 10;

const SORT_ORDERS = {
  ASC: "asc",
  DESC: "desc",
};

const SORT_FIELDS = {
  bookings: ["startTime", "totalCost"],
};

const DEFAULT_SORT = {
  BY: SORT_FIELDS.bookings[0],
  ORDER: SORT_ORDERS.DESC,
};

const MILES_METER_RATIO = 1609.34;

export {
  HTTP_STATUS,
  SORT_ORDERS,
  DEFAULT_PAGE_LIMIT,
  SORT_FIELDS,
  DEFAULT_SORT,
  MILES_METER_RATIO,
};
