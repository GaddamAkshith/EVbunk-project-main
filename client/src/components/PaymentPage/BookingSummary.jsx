import React from "react";

// {
//     station: {
//       name: string,
//       location: {
//         address: string,
//         city: string,
//         state: string,
//         zip: string
//       }
//     },
//     booking: {
//       startTime: Date or string,
//       numberOfSessions: number,
//       totalCost: number
//     }
//   }

const SESSION_MINUTES = 15;

const BookingSummary = ({ station, booking }) => {
  if (!station || !booking) return null;

  const start = new Date(booking.startTime);
  const end = new Date(
    start.getTime() + booking.numberOfSessions * SESSION_MINUTES * 60000
  );

  const formatTime = (time) =>
    time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  const formatDate = (date) =>
    date.toLocaleDateString("en-IN", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return (
    <div
      style={{
        border: "1px solid #ccc",
        borderRadius: 8,
        padding: 16,
        marginBottom: 24,
      }}
    >
      <h3 style={{ marginBottom: 8 }}>Booking Summary</h3>
      <p>
        <strong>Station:</strong> {station.name}
      </p>
      <p>
        <strong>Location:</strong> {station.location.address},{" "}
        {station.location.city}, {station.location.state} {station.location.zip}
      </p>
      <p>
        <strong>Date:</strong> {formatDate(start)}
      </p>
      <p>
        <strong>Time:</strong> {formatTime(start)} – {formatTime(end)}
      </p>
      <p>
        <strong>Sessions:</strong> {booking.numberOfSessions} ×{" "}
        {SESSION_MINUTES} min
      </p>
      <p>
        <strong>Vehicle Registration:</strong> {booking.vehicleRegNumber}
      </p>
      <p>
        <strong>Total Cost:</strong>  ₹{booking.totalCost.toFixed(2)}
      </p>
    </div>
  );
};

export default BookingSummary;
