import React, { useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";

const env = import.meta.env;

const PayWithStripeCheckoutButton = ({
  stationId,
  startTime,
  numberOfSessions,
  vehicleRegNumber,
}) => {
  const { idToken } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const start = new Date(startTime);
      const end = new Date(start.getTime() + numberOfSessions * 15 * 60 * 1000); // 15 minutes per session

      // confirm slot availability once again
      const checkRes = await fetch(
        `${env.VITE_SERVER_API}/stations/${stationId}/check-slot?startTime=${start.toISOString()}&endTime=${end.toISOString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        }
      );

      const checkData = await checkRes.json();

      if (!checkRes.ok || checkData.available === false) {
        alert(
          checkData.message ||
            "Slot is already booked. Please choose another time."
        );
        throw new Error("Slot is not available");
      }

      const res = await fetch(
        `${env.VITE_SERVER_API}/payments/checkout-session`,
        {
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
          }),
        }
      );

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("Checkout session failed.");
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleCheckout}
      disabled={loading}
      style={{
        marginTop: "12px",
        padding: "10px 16px",
        background: "#635bff",
        color: "white",
        border: "none",
        borderRadius: 4,
        cursor: "pointer",
      }}
    >
      {loading ? "Redirecting..." : "💳 Pay with Stripe Checkout"}
    </button>
  );
};

export default PayWithStripeCheckoutButton;