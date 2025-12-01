import axios from "../api/axiosInstance";

export const createStationForProvider = async (token, station) => {
  const response = await axios.post("/stations", station, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};
export const updateStationForProvider = async (token, station, id) => {
  const response = await axios.put(`/stations/${id}`, station, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getStationsFromProvider = async (token, id) => {
  const response = await axios.get("/stations/owner/" + id, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getRevenueFromProvider = async (token, id) => {
  const response = await axios.get(`/users/earnings-3-months`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const deleteStationForProvider = async (token, stationId) => {
  const response = await axios.delete(`/stations/${stationId}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  // console.log(response.data)
  return response.data;
};
export const getStationById = async (token, stationId) => {
  const response = await axios.get(`/stations/${stationId}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const toggleActiveForProvider = async (token, stationId) => {
  const response = await axios.get(`/stations/active/${stationId}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const toggleBookingStatusForProvider = async (
  token,
  updatedBookign,
  bookingId
) => {
  const response = await axios.patch(`/bookings/${bookingId}`, updatedBookign, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};
