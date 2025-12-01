import axios from "../api/axiosInstance";

export const findNearestStations = async (uid, coord) => {
  const response = await axios.post("/stations/neareststations", coord, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${uid}`,
    },
  });
  return response.data;
};

export const updateUser = async (id, updateObject, idToken) => {
  const res = await axios.patch(`/users/${id}`, JSON.stringify(updateObject), {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`
    }
  });
  return res.data;
};

export const deleteUser = async (id, idToken) => {
  try {
    const res = await axios.delete(`/users/${id}`, {
      headers: {
        Authorization: `Bearer ${idToken}`
      }
    });
    return res.data;
  } catch (e) {
    throw new Error(e.response.data.error);
  }
};

export const getStation = async (token, stationId) => {
  const response = await axios.get("/stations/" + stationId, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const createReview = async (token, stationId, review) => {
  const response = await axios.post(`/stations/${stationId}/reviews`, review, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};


export const deleteReview = async (token, stationId, reviewId) => {
  const response = await axios.delete(`/stations/${stationId}/reviews/${reviewId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};