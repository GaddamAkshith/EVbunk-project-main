import axios from "../api/axiosInstance";

export const getAllProviders = async (idToken) => {
  const response = await axios.get("/admin/providers", {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });
  return response.data.providers;
};

export const updateProviderStatus = async (firebaseUID, status, idToken) => {
  const response = await axios.patch(
    `/admin/update-provider-profile-status/${firebaseUID}`,
    { status },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
    }
  );
  return response.data.user;
};

export const getAllStationsForAdmin = async (token) => {
  const response = await axios.get(`/stations/`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export default {
  getAllProviders,
  updateProviderStatus,
  getAllStationsForAdmin,
};
