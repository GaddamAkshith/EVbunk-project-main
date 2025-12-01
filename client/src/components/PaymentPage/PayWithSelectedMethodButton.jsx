import React, { useState, useRef, useContext, useEffect } from "react";
import { useStripe } from "@stripe/react-stripe-js";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import { stripeServiceFunctions } from "../../data";

const env = import.meta.env;

const PayWithSelectedMethodButton = ({
  stationId,
  startTime,
  numberOfSessions,
  vehicleRegNumber,
  paymentMethodId,
}) => {
  const stripe = useStripe();
  const navigate = useNavigate();
  const { idToken } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  useEffect(() => {
    if (!paymentMethodId) {
      setError(
        "Please add or select a payment method before proceeding, or checkout using the Stripe Checkout Button."
      );
    } else {
      setError("");
    }
  }, [paymentMethodId]);

  const handlePayment = async () => {
    if (loading || inFlight.current || !paymentMethodId) return;
    setLoading(true);
    inFlight.current = true;
    setError("");

    let bookingId;
    try {
      if (!stripe) {
        throw new Error("Stripe not correctly initialized");
      }

      const start = new Date(startTime);
      const end = new Date(start.getTime() + numberOfSessions * 15 * 60 * 1000);

      const checkRes = await fetch(
        `${
          env.VITE_SERVER_API
        }/stations/${stationId}/check-slot?startTime=${start.toISOString()}&endTime=${end.toISOString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        }
      );

      const checkData = await checkRes.json();

      if (!checkRes.ok || checkData.available === false) {
        setError(
          checkData.message ||
            "Slot is already booked. Please choose another time."
        );
        throw new Error("Slot is no longer available");
      }

      //Create the booking and the payment intent
      const res = await fetch(`${env.VITE_SERVER_API}/payments/intent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          stationId,
          startTime,
          numberOfSessions,
          vehicleRegNumber,
          paymentMethodId,
        }),
      });

      const dataIntent = await res.json();

      if (!dataIntent.clientSecret || !dataIntent.paymentIntentId) {
        throw new Error("Payment initiation failed.");
      }

      bookingId = dataIntent.bookingId;
      await stripeServiceFunctions.confirmPayment(
        stripe,
        dataIntent.clientSecret,
        paymentMethodId,
        dataIntent.bookingId,
        dataIntent.paymentIntentId,
        idToken
      );

      // const result = await stripe.confirmCardPayment(dataIntent.clientSecret, {
      //   payment_method: paymentMethodId,
      // });

      // if (result.error) {
      //   throw new Error(result.error.message);
      // }
      // console.log(result);



      navigate(`/booking-success?bookingId=${dataIntent.bookingId}`);
    } catch (err) {
      //Soft error
      if (bookingId && (err?.response?.data?.error === "Booking was already confirmed")) {
        navigate(`/booking-success?bookingId=${bookingId}`);
        return;
      }

      console.log(err);
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  };

  return (
    <div className="mt-6">
      <button
        onClick={handlePayment}
        disabled={loading || !paymentMethodId}
        type="button"
        className={`px-4 py-2 rounded-md text-white text-sm font-medium transition
          ${
            loading || !paymentMethodId
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
      >
        {loading
          ? "Processing..."
          : paymentMethodId
          ? "Pay with Selected Card"
          : "No Payment Method"}
      </button>

      {error && <p className="text-red-600 font-medium mt-2">{error}</p>}

      {!paymentMethodId && (
        <div className="mt-3">
          <button
            onClick={() => navigate("/add-payment-method")}
            className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white text-sm rounded-md font-medium transition"
          >
            Add Payment Method
          </button>
        </div>
      )}
    </div>
  );
};

export default PayWithSelectedMethodButton;
