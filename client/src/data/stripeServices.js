import axios from "../api/axiosInstance.js";
const env = import.meta.env;

export const fetchSavedPaymentMethods = async (idToken) => {
  const res = await fetch(`${env.VITE_SERVER_API}/payments/methods`, {
    method: "GET",
    headers: { Authorization: `Bearer ${idToken}` },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch saved payment methods");
  }

  const data = await res.json();
  return Array.isArray(data) ? data : [];
};

export const deletePaymentMethod = async (methodId, idToken) => {
  const res = await fetch(
    `${env.VITE_SERVER_API}/payments/methods/${methodId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    }
  );

  if (!res.ok) {
    throw new Error("Failed to delete payment method");
  }

  const data = await res.json();
  return data;
};

export const confirmPayment = async (
  stripe,
  clientSecret,
  paymentMethodId,
  id,
  stripePaymentId,
  idToken
) => {
  if (!stripe) throw new Error("Stripe not correctly initialized");

  const result = await stripe.confirmCardPayment(clientSecret, {
    payment_method: paymentMethodId,
  });
  if (result.error) throw new Error(result.error.message);

  const res = await axios.post(`/bookings/confirm/${id}`, { stripePaymentId }, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
  });

  return res;
};
