//Any helper that is miscellaneous/useful.

export const toTitleCase = (str) => {
  return str.charAt(0).toUpperCase().concat(str.substring(1).toLowerCase());
};

export const dateToTime = (date) => {
  let time = date.toLocaleTimeString().split(":00 ");
  return time[0] + " " + time[1];
};