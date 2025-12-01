import React from "react";
import "./AvailabilityDisplay.css";

const WEEK_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Utility: convert "13:00" to "1:00 PM"
const formatTime = (timeStr) => {
  const [hour, minute] = timeStr.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute);
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const AvailabilityDisplay = ({ availability }) => {
  const { from, to, days } = availability;

  return (
    <div className="availability-container">
      <h3 className="availability-title">Station Availability</h3>

      <div className="availability-section">
        <strong>🕒 Available Time:</strong>{" "}
        <span className="availability-time">
          {formatTime(from)} to {formatTime(to)}
        </span>
      </div>

      <div className="availability-section">
        <strong>📅 Available Days:</strong>
        <div className="availability-days">
          {WEEK_DAYS.map((day) => (
            <span
              key={day}
              className={`day-pill ${
                days.includes(day) ? "day-available" : "day-unavailable"
              }`}
            >
              {day}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AvailabilityDisplay;
