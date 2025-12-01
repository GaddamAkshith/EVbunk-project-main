import React, { useContext, useEffect, useState } from "react";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import { AuthContext } from "../../contexts/AuthContext";

const env = import.meta.env;

const AddNewPaymentMethodForm = ({ onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { idToken } = useContext(AuthContext);
  const [clientSecret, setClientSecret] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const getClientSecret = async () => {
      try {
        const res = await fetch(`${env.VITE_SERVER_API}/payments/setup-intent`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        });

        const data = await res.json();
        setClientSecret(data.clientSecret);
      } catch (err) {
        console.error("Failed to get client secret", err);
        setError("Unable to start setup intent");
      }
    };

    getClientSecret();
  }, [idToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!stripe || !elements || !clientSecret) return;

    const result = await stripe.confirmCardSetup(clientSecret, {
      payment_method: {
        card: elements.getElement(CardElement),
      },
    });

    if (result.error) {
      setError(result.error.message);
      setLoading(false);
    } else {
      setLoading(false);
      onSuccess(result.setupIntent.payment_method);
    }
  };

  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: "8px",
        padding: "20px",
        backgroundColor: "#f9f9f9",
        maxWidth: "450px",
        margin: "24px 0",
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      }}
    >
      <h3 style={{ marginBottom: "16px", color: "#333" }}>
        ➕ Add a New Payment Method
      </h3>

      <form onSubmit={handleSubmit}>
        <div
          style={{
            padding: "12px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            marginBottom: "12px",
            background: "#fff",
          }}
        >
          <CardElement />
        </div>

        {error && <p style={{ color: "red", marginBottom: 12 }}>{error}</p>}

        <button
          type="submit"
          disabled={!stripe || loading}
          style={{
            padding: "10px 18px",
            backgroundColor: "#0070f3",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: "bold",
          }}
        >
          {loading ? "Saving..." : "💾 Save Card"}
        </button>
      </form>
    </div>
  );
};

export default AddNewPaymentMethodForm;