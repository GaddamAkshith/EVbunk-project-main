import React from "react";
import { useNavigate } from "react-router-dom";

const ProceedToPaymentButton = ({ bookingData, disabled }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/payment", {
      state: {
        bookingData,
      },
    });
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      style={{
        backgroundColor: disabled ? "#ccc" : "#2d7ef7",
        color: "#fff",
        border: "none",
        borderRadius: "6px",
        padding: "10px 20px",
        fontSize: "16px",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      Proceed to Payment Method
    </button>
  );
};

export default ProceedToPaymentButton;
