import React, { useState, useEffect, useContext } from "react";

import "./BookingForm.css";
import { AuthContext } from "../../contexts/AuthContext";
import { formatDateInTimeZone } from "../../helpers/timeHelper";
import { MAX_SESSIONS_LIMIT } from "../../helpers/constants";

const env = import.meta.env;
const SESSION_MINUTES = 15;

//https://stackoverflow.com/a/65758103
const dateToISOButLocal = (date) => {
  return date.toLocaleString('sv').replace(' ', 'T');
}


const BookingForm = ({
  stationId,
  pricePerSession,
  availability,
  prefill = {},
  onSubmit,
}) => {
  const {
    startTime,
    numberOfSessions: prefillSessions,
    vehicleRegNumber: prefillVehicleRegNumber,
  } = prefill;

  const [vehicleRegNumber, setVehicleRegNumber] = useState(
    prefillVehicleRegNumber || ""
  );
  const { idToken } = useContext(AuthContext);

  const [date, setDate] = useState(
    startTime ? formatDateInTimeZone(new Date(startTime)) : ""
  );
  const [time, setTime] = useState(
    startTime ? new Date(startTime).toTimeString().slice(0, 5) : ""
  );
  const [numberOfSessions, setNumberOfSessions] = useState(
    prefillSessions || 1
  );
  const [reservedSlots, setReservedSlots] = useState([]);
  const [maxSessionsAllowed, setMaxSessionsAllowed] = useState(8);
  const [totalCost, setTotalCost] = useState(0);
  const [endTime, setEndTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [slotsLoaded, setSlotsLoaded] = useState(false); // New flag

  const getMaxValidSessions = (start, reserved, endLimit) => {
    let maxSessions = 0;
    let current = new Date(start);

    while (current < endLimit) {
      const next = new Date(current.getTime() + SESSION_MINUTES * 60000);
      const overlaps = reserved.some(
        ({ start, end }) =>
          (current >= start && current < end) ||
          (next > start && next <= end) ||
          (current <= start && next >= end)
      );
      if (overlaps || next > endLimit) break;
      maxSessions++;
      current = next;
    }

    return maxSessions;
  };

  useEffect(() => {
    if (!date || !stationId) return;

    setSlotsLoaded(false);

    const [year, month, day] = date.split("-");
    const localDate = new Date(year, month - 1, day);
    const selectedDay = new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      timeZone: "America/New_York",
    }).format(localDate);

    if (
      !Array.isArray(availability?.days) ||
      !availability.days.includes(selectedDay)
    ) {
      setAvailableSlots([]);
      setTime("");
      setError(`Station is closed on ${selectedDay}`);
      return;
    }

const fetchSlots = async () => {
      try {
        const baseUrl = env.VITE_SERVER_API.replace(/\/+$/, ""); // Trim trailing slash(s)
        const res = await fetch(
          `${baseUrl}/stations/${stationId}/available-slots?date=${date}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          }
        );
        const data = await res.json();

        if (!res.ok) {
          setAvailableSlots([]);
          setTime("");
          setReservedSlots([]);
          setError(
            typeof data.message === "string"
              ? data.message
              : "Failed to fetch slots"
          );
          return;
        }

        setAvailableSlots(Array.isArray(data.slots) ? data.slots : []);
        setReservedSlots(
          Array.isArray(data.reserved)
            ? data.reserved.map((r) => ({
                start: new Date(r.start),
                end: new Date(r.end),
              }))
            : []
        );
        if (!prefill.startTime) setTime("");
        setError(
          data?.slots?.length === 0 ? "No available slots on this date" : ""
        );
        setSlotsLoaded(true); // Mark slots loaded
      } catch (err) {
        console.error("Error fetching slots:", err);
        setAvailableSlots([]);
        setTime("");
        setError("Failed to fetch available slots");
      }
    };

    fetchSlots();
  }, [date, stationId, idToken, availability.days, prefill.startTime]);

  useEffect(() => {
    const cost = numberOfSessions * pricePerSession;
    setTotalCost(cost.toFixed(2));

    if (date && time) {
      const start = new Date(`${date}T${time}`);
      const end = new Date(
        start.getTime() + SESSION_MINUTES * numberOfSessions * 60000
      );
      setEndTime(end.toTimeString().slice(0, 5));
    }
  }, [numberOfSessions, time, date, pricePerSession]);

  useEffect(() => {
    if (!slotsLoaded || !time || !date) return;

    const start = new Date(`${date}T${time}`);
    const end = availability?.to
      ? new Date(`${date}T${availability.to}`)
      : new Date(`${date}T23:59`);

    const max = getMaxValidSessions(start, reservedSlots, end);
    const safeMax = Math.max(1, Math.min(max, MAX_SESSIONS_LIMIT));

    setMaxSessionsAllowed(safeMax);
  }, [slotsLoaded, time, date, reservedSlots, availability.to]);

  useEffect(() => {
    if (numberOfSessions < 1 || numberOfSessions > maxSessionsAllowed) {
      console.warn(
        `numberOfSessions (${numberOfSessions}) out of bounds, adjusting to ${maxSessionsAllowed}`
      );
      setNumberOfSessions(maxSessionsAllowed);
    } else {
      // console.log("numberOfSessions is valid:", numberOfSessions);
    }
  }, [maxSessionsAllowed, numberOfSessions]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setHasSubmitted(true);

    const errors = {};
    if (!date) errors.date = "Please select a date.";
    if (!time) errors.time = "Please select a start time.";
    if (!numberOfSessions || numberOfSessions < 1)
      errors.sessions = "Please enter at least one session.";
    if (!vehicleRegNumber.trim()) {
      errors.vehicleRegNumber = "Vehicle registration number is required.";
    } else if (!/^[A-Z0-9 -]{2,15}$/i.test(vehicleRegNumber)) {
      errors.vehicleRegNumber = "Invalid registration number format.";
    }
    if (error) errors.time = error;

    setFormErrors(errors);

    if (Object.keys(errors).length === 0) {
      const startTime = new Date(`${date}T${time}`);
      onSubmit({ startTime, numberOfSessions, vehicleRegNumber });
    }
  };

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <h3>Book a Slot</h3>

      {availability && (
        <p className="availability-info">
          Open from <strong>{availability.from}</strong> to{" "}
          <strong>{availability.to}</strong> on{" "}
          <strong>{availability.days.join(", ")}</strong>
        </p>
      )}

      <label>Vehicle Registration Number</label>
      <input
        type="text"
        value={vehicleRegNumber}
        onChange={(e) => {
          setVehicleRegNumber(e.target.value.toUpperCase());
          setFormErrors((prev) => {
            const updated = { ...prev };
            delete updated.vehicleRegNumber;
            return updated;
          });
        }}
        placeholder="e.g. MH12AB1234"
      />
      {hasSubmitted && formErrors.vehicleRegNumber && (
        <p className="error-message">{formErrors.vehicleRegNumber}</p>
      )}

      <label>Date</label>
      <input
        type="date"
        value={date}
        min={dateToISOButLocal(new Date()).split("T")[0]}
        onChange={(e) => {
          setDate(e.target.value);
          setFormErrors((prev) => {
            const updated = { ...prev };
            delete updated.date;
            return updated;
          });
        }}
      />
      {hasSubmitted && formErrors.date && (
        <p className="error-message">{formErrors.date}</p>
      )}

      <label>Select Start Time</label>
      <select
        value={time}
        onChange={(e) => {
          setTime(e.target.value);
          if (formErrors.time || error) {
            setFormErrors((prev) => {
              const updated = { ...prev };
              delete updated.time;
              return updated;
            });
            setError("");
          }
        }}
        disabled={!availableSlots.length}
      >
        <option value="">Select Start Time</option>
        {availableSlots.map((slot) => (
          <option key={slot.start} value={slot.start}>
            {new Date(`${date}T${slot.start}`).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </option>
        ))}
      </select>

      {availableSlots.length === 0 && !error && (
        <p className="error-message">No slots available on this day</p>
      )}
      {error && <p className="error-message">{error}</p>}
      {hasSubmitted && formErrors.time && (
        <p className="error-message">{formErrors.time}</p>
      )}

      <label>Select Number of Charging Sessions (15 min each)</label>
      <select
        value={numberOfSessions}
        onChange={(e) => {
          setNumberOfSessions(parseInt(e.target.value));
          setFormErrors((prev) => {
            const updated = { ...prev };
            delete updated.sessions;
            return updated;
          });
        }}
      >
        {[...Array(maxSessionsAllowed)].map((_, i) => (
          <option key={i + 1} value={i + 1}>
            {i + 1} session{i > 0 ? "s" : ""} ({(i + 1) * 15} mins)
          </option>
        ))}
      </select>
      {hasSubmitted && formErrors.sessions && (
        <p className="error-message">{formErrors.sessions}</p>
      )}

      {endTime && (
        <p>
          <strong>Your Charging Session Ends At:</strong> {endTime}
        </p>
      )}
      <p>
        <strong>Your Estimated Total Cost:</strong> ₹{totalCost}
      </p>

      <button type="submit" disabled={!!Object.keys(formErrors).length}>
        Proceed to Checkout
      </button>
    </form>
  );
};

export default BookingForm;
