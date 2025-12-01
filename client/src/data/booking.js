import axios from "../api/axiosInstance.js";

export const getAllBookings = async (idToken) => {
  let res = await axios.get(`/bookings`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`
    }
  });

  return res.data;  // Changed this line to return res.data instead of res.data.bookings
};

export const moveBooking = async (id, startTime, idToken) => {
  let res = await axios.patch(`/bookings/move/${id}`, {startTime: startTime.toISOString()}, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`
    }
  });

  return res;
};

export const checkInBooking = async (id, idToken) => {
  let res = await axios.post(`/bookings/checkin/${id}`, {}, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`
    }
  });

  return res;
};

export const cancelBooking = async (id, idToken) => {
  let res = await axios.post(`/bookings/cancel/${id}`, {}, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`
    }
  });

  return res;
};
