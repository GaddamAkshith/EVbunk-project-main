import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "./firebase/firebaseConfig.js";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = loadStripe(publishableKey);
const root = createRoot(document.getElementById("root"));

const appWithStripe = (
  <Elements stripe={stripePromise}>
    <App />
  </Elements>
);

if (import.meta.env.VITE_STRICT_MODE === "true") {
  root.render(<React.StrictMode>{appWithStripe}</React.StrictMode>);
} else {
  root.render(appWithStripe);
}
