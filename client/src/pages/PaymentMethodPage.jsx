import { useLocation, useNavigate } from "react-router";
import BookingSummary from "../components/PaymentPage/BookingSummary";
import { useContext, useEffect, useState, useCallback } from "react";
import { AuthContext } from "../contexts/AuthContext";
import SavedPaymentMethodsList from "../components/PaymentPage/SavedPaymentMethodsList";
import AddNewPaymentMethodForm from "../components/PaymentPage/AddNewPaymentMethodForm";
import PayWithSelectedMethodButton from "../components/PaymentPage/PayWithSelectedMethodButton";
import PayWithStripeCheckoutButton from "../components/PaymentPage/PayWithStripeCheckoutButton";
import { stripeServiceFunctions } from "../data/index";

const env = import.meta.env;

function PaymentMethodPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const booking = state?.booking;
  const station = state?.station;
  const { idToken } = useContext(AuthContext);

  const [savedMethods, setSavedMethods] = useState([]);
  const [selectedMethodId, setSelectedMethodId] = useState(null);

  const fetchAndSetPaymentMethods = useCallback(async () => {
    try {
      const methods = await stripeServiceFunctions.fetchSavedPaymentMethods(idToken);
      setSavedMethods(methods);
      setSelectedMethodId(methods[0]?.id || null);
    } catch (err) {
      console.error("Failed to fetch saved payment methods", err);
    }
  }, [idToken]);

  useEffect(() => {
    fetchAndSetPaymentMethods();
  }, [fetchAndSetPaymentMethods]);

  if (!state) {
    return <div className="m-3">You are not authorized to view this page.</div>;
  }

  return (
    <div>
      <BookingSummary station={station} booking={booking} />

      <SavedPaymentMethodsList
        paymentMethods={savedMethods}
        selectedId={selectedMethodId}
        onSelect={setSelectedMethodId}
        onDelete={async (methodId) => {
          await fetch(`${env.VITE_SERVER_API}/payments/methods/${methodId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${idToken}` },
          });
          fetchAndSetPaymentMethods();
        }}
      />

      <AddNewPaymentMethodForm onSuccess={fetchAndSetPaymentMethods} />

      <PayWithSelectedMethodButton
        startTime={booking.startTime}
        stationId={booking.station}
        numberOfSessions={booking.numberOfSessions}
        vehicleRegNumber={booking.vehicleRegNumber}
        paymentMethodId={selectedMethodId}
        station={station}
      />

      <PayWithStripeCheckoutButton
        startTime={booking.startTime}
        stationId={booking.station}
        numberOfSessions={booking.numberOfSessions}
        vehicleRegNumber={booking.vehicleRegNumber}
      />

      <button
        onClick={() =>
          navigate(`/stations/${booking.station}`, { state: { prefill: booking } })
        }
        style={{
          padding: "10px 16px",
          background: "#f5f5f5",
          border: "1px solid #ccc",
          borderRadius: 4,
          cursor: "pointer",
          marginTop: 12,
        }}
      >
        🔙 Back to Station Details to Update Slot
      </button>
    </div>
  );
}

export default PaymentMethodPage;
