import React from "react";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import PaymentMethodPage from "../../pages/PaymentMethodPage";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const PaymentMethodWrapper = () => {
  return (
    <Elements stripe={stripePromise}>
      <PaymentMethodPage />
    </Elements>
  );
};

export default PaymentMethodWrapper;
