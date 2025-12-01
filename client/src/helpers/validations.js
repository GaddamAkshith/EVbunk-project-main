import moment from "moment";
import validator from "validator";
import { ROLES, PROFILE_STATUS, VALID_VEHICLES } from "./constants";

const isValidBoolean = (bool, paramName = "Parameter") => {
  if (typeof bool !== "boolean") {
    throw new Error(`${paramName} must be a boolean value`);
  }
};

const isValidString = (
  str,
  paramName = "String param",
  returnTrimValue = true
) => {
  if (!str) throw new Error(`You must provide a ${paramName}`);
  if (typeof str !== "string")
    throw new Error(`${paramName} should be of type of string`);
  if (!str.trim())
    throw new Error(`${paramName} cannot be an empty string or just spaces`);
  return returnTrimValue ? str.trim() : str;
};

const isValidNumber = (num, paramName = "Number", throwError = true) => {
  const isValid = typeof num === "number" && !isNaN(num);
  if (throwError && !isValid)
    throw new Error(`${paramName} should be a valid number`);
  return isValid;
};

const isValidWholeNumber = (num, paramName = "Number", throwError = true) => {
  isValidNumber(num, paramName);
  let isValid = typeof num === "number" && !isNaN(num);
  if (throwError && !isValid)
    throw new Error(`${paramName} should be a valid number`);
  isValid = Number.isInteger(num) && num >= 0;
  if (throwError && !isValid)
    throw new Error(`${paramName} should be a whole number`);
  return isValid;
};

const isValidArray = (arr, paramName = "Array") => {
  if (!arr) throw new Error(`You must provide ${paramName}`);
  if (typeof arr !== "object" || !Array.isArray(arr))
    throw new Error(`Invalid ${paramName}, ${paramName} should be an array`);
  if (!arr.length)
    throw new Error(`${paramName} argument should have at least one value`);
};

const isValidObject = (obj, paramName = "Object", checkKeyLength = true) => {
  if (!obj) throw new Error(`You must provide a ${paramName}`);
  if (typeof obj !== "object")
    throw new Error(`${paramName} should be of type object`);
  if (typeof obj === "object") {
    if (Array.isArray(obj)) {
      throw new Error(`${paramName} cannot be an array`);
    } else {
      if (checkKeyLength && !Object.keys(obj).length)
        throw new Error(`${paramName} cannot be an empty object`);
    }
  }
};

const isValidDate = (dateString, paramName = "Date") => {
  dateString = isValidString(dateString, paramName);
  const date = moment(dateString, "MM/DD/YYYY", true);
  if (!date.isValid()) throw new Error(`${paramName} is not a valid date`);
  if (date.isAfter(moment()))
    throw new Error(`${paramName} is not a valid date`);
  return dateString;
};

const isValidName = (name, paramName = "Name") => {
  name = isValidString(name, paramName);
  if (name.length < 2)
    throw new Error(`${paramName} must be at least 5 characters long.`);
  let hasLetter = false;
  let hasInvalidChar = false;

  for (let char of name) {
    if ((char >= "a" && char <= "z") || (char >= "A" && char <= "Z")) {
      hasLetter = true;
    } else if (!(char >= "0" && char <= "9")) {
      hasInvalidChar = true;
    }
  }

  if (!hasLetter) throw new Error(`${paramName} must contain characters`);
  if (hasInvalidChar)
    throw new Error(`${paramName} should be a combination of characters`);

  return name;
};

const isValidEmail = (email) => {
  if (!validator.isEmail(email))
    throw new Error("Email is invalid. Please enter a valid email address.");
  return email;
};

const isValidPassword = (password) => {
  const isValid = validator.isStrongPassword(password, {
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  });
  if (!isValid)
    throw new Error(
      "Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character."
    );
  return password;
};

const isValidRole = (role) => {
  role = isValidString(role, "Role");
  if (!Object.values(ROLES).includes(role)) {
    throw new Error(`Role must be one of: ${Object.values(ROLES).join(", ")}`);
  }
  return role;
};

const isValidProfileStatus = (status) => {
  status = isValidString(status, "Profile Status");
  if (!Object.values(PROFILE_STATUS).includes(status)) {
    throw new Error(
      `Profile status must be one of: ${Object.values(PROFILE_STATUS).join(
        ", "
      )}`
    );
  }
  return status;
};

const isValidVehicleType = (vehicleType) => {
  vehicleType = isValidString(vehicleType, "Default Vehicle");
  if (!VALID_VEHICLES.includes(vehicleType)) {
    throw new Error(`Default vehicle must be one of: ${VALID_VEHICLES.join(", ")}`);
  }
  return vehicleType;
};

export const metersToMiles = (meters) => {
  const miles = meters / 1609.34;
  return miles.toFixed(2) + " mi";
};

// export const secToTime = (time) => {
//   let date = new Date(0);
//   date.setSeconds(time);
//   let timeString = date.toISOString().substring(11, 19);
//   return timeString;
// };
export const secToTime = (time) => {
  const mins = Math.round(time / 60);
  const hours = Math.floor(mins / 60);
  const remainingMins = mins % 60;

  if (hours && remainingMins) return `${hours} hr ${remainingMins} min`;
  if (hours) return `${hours} hr`;
  return `${remainingMins} min`;
};

export const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const validationMethods = {
  isValidBoolean,
  isValidString,
  isValidNumber,
  isValidWholeNumber,
  isValidArray,
  isValidObject,
  isValidDate,
  isValidName,
  isValidEmail,
  isValidPassword,
  isValidRole,
  isValidProfileStatus,
  isValidVehicleType,
  metersToMiles,
  secToTime,
};

export { validationMethods };
