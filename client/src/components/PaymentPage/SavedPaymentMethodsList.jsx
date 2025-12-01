import React from "react";

const SavedPaymentMethodsList = ({
  paymentMethods,
  selectedId,
  onSelect,
  onDelete,
}) => {
  if (!paymentMethods || paymentMethods.length === 0) {
    return <p>No saved payment methods found.</p>;
  }

  return (
    <div style={{ marginBottom: "24px" }}>
      <h3>Saved Payment Methods</h3>
      {paymentMethods.map((method) => (
        <div
          key={method.id}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
            padding: 10,
            border:
              method.id === selectedId ? "2px solid #0070f3" : "1px solid #ccc",
            borderRadius: 6,
          }}
        >
          <div
            onClick={() => onSelect(method.id)}
            style={{ display: "flex", alignItems: "center", cursor: "pointer" }}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method.id}
              checked={selectedId === method.id}
              onChange={() => onSelect(method.id)}
              style={{ marginRight: 10 }}
            />
            <label>
              {method.card.brand.toUpperCase()} ending in {method.card.last4}{" "}
              (exp: {method.card.exp_month}/{method.card.exp_year})
            </label>
          </div>
          <button
            onClick={() => onDelete(method.id)}
            style={{
              marginLeft: 16,
              backgroundColor: "transparent",
              color: "red",
              border: "none",
              cursor: "pointer",
            }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

export default SavedPaymentMethodsList;
