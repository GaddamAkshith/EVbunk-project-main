import { useState, useContext, useEffect, useCallback } from "react";
import { Elements } from "@stripe/react-stripe-js";
import { AuthContext } from "../../contexts/AuthContext.jsx";
import { stripeServiceFunctions } from "../../data/index.js";
import SavedPaymentMethodsList from "../PaymentPage/SavedPaymentMethodsList";
import AddNewPaymentMethodForm from "../PaymentPage/AddNewPaymentMethodForm";

const UserFinancials = ({ firebaseUser, mongoUser }) => {
  const { idToken } = useContext(AuthContext);
  const [savedMethods, setSavedMethods] = useState([]);
  const [selectedMethodId, setSelectedMethodId] = useState(null);

  const fetchAndSetPaymentMethods = useCallback(async () => {
    try {
      const methods = await stripeServiceFunctions.fetchSavedPaymentMethods(
        idToken
      );
      setSavedMethods(methods);
      setSelectedMethodId(methods[0]?.id);
    } catch (err) {
      console.error(err.message);
    }
  }, [idToken]);

  const handleDeletePaymentMethod = async (methodId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this payment method?"
    );
    if (!confirmDelete) return;

    try {
      await fetch(`http://localhost:3000/payments/methods/${methodId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });

      // refresh list
      setSavedMethods((prev) => prev.filter((m) => m.id !== methodId));
      if (selectedMethodId === methodId) {
        setSelectedMethodId(null);
      }
    } catch (err) {
      console.error("Failed to delete payment method:", err.message);
      alert("Failed to delete payment method.");
    }
  };

  useEffect(() => {
    fetchAndSetPaymentMethods();
  }, [fetchAndSetPaymentMethods]);

  return (
    <div className="bg-gray-100 p-3 rounded-2xl mt-3">
      <h2 className="text-2xl font-semibold mb-3">Financials</h2>
      <hr className="border border-gray-300 mb-3" />

      <SavedPaymentMethodsList
        paymentMethods={savedMethods}
        selectedId={selectedMethodId}
        onSelect={setSelectedMethodId}
        onDelete={handleDeletePaymentMethod}
      />

      <AddNewPaymentMethodForm onSuccess={fetchAndSetPaymentMethods} />
    </div>
  );
};

export default UserFinancials;
