import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import * as utils from "../helpers/utils.js";

const env = import.meta.env;

const BookingSuccess = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const { idToken, mongoUser, setMongoUser } = useContext(AuthContext);

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await fetch(
          `${env.VITE_SERVER_API}/bookings/${bookingId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          }
        );
        const data = await res.json();
        setBooking(data);

        if (mongoUser) {
          let new_bookings = [];
          let created = true; //false if booking is already inside the list of bookings
          for (let booking of mongoUser.bookings) {
            if (booking._id !== data._id) {
              new_bookings.push(booking);
              continue;
            }
            created = false;
            new_bookings.push(data);
          }
          if (created) new_bookings.push(data);

          setMongoUser({...mongoUser, bookings: new_bookings});
        }

        // Retry if unpaid and retryCount < 5
        if (data?.paymentStatus === "unpaid" && retryCount < 5) {
          setTimeout(() => {
            setRetryCount((r) => r + 1);
          }, 2000);
        }
      } catch (err) {
        console.error("Failed to fetch booking:", err);
      } finally {
        setLoading(false);
      }
    };

    if (bookingId && idToken) fetchBooking();
  }, [bookingId, idToken, retryCount]);

  if (!bookingId) {
    return (
      <div className="m-3">
        You are not authorized to view this page.
      </div>
    );
  }

  if (loading) return <p>Loading booking details...</p>;
  if (!booking || !booking.station)
    return <p>Booking details not available.</p>;

  const { station } = booking;

  return (
    <div className="m-3">
      <h2 className="text-3xl mb-2 font-bold">🎉 Booking Confirmed!</h2>
      <p className="text-sm">
        Thank you for booking at{" "}
        <Link
          className="text-blue-800 hover:text-blue-600"
          to={`/stations/${station._id}`}
        >
          {station.name}
        </Link>
      </p>

      <hr className="mt-3 mb-3"></hr>

      <div className="bg-gray-200 w-1/2 p-3 rounded-2xl">
        <div>
          <h4 className="text-xl font-bold mb-1">📍 Station Details</h4>
          <p>
            <strong>Address:</strong> {station.location?.address},{" "}
            {station.location?.city}, {station.location?.state}{" "}
            {station.location?.zip}
          </p>
          <p>
            <strong>Charger Type:</strong> {station.chargerType}
          </p>
        </div>

        <div className="mt-3">
          <h4 className="text-xl font-bold mb-1">📆 Booking Details</h4>
          <p>
            <strong>Vehicle Registration Number:</strong>{" "}
            {booking.vehicleRegNumber} (15 mins each)
          </p>
          <p>
            <strong>Date:</strong>{" "}
            {new Date(booking.startTime).toLocaleDateString()}
          </p>
          <p>
            <strong>Start Time:</strong>{" "}
            {new Date(booking.startTime).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          <p>
            <strong>Sessions:</strong> {booking.numberOfSessions} (15 mins each)
          </p>
          <p>
            <strong>Total Duration:</strong> {booking.numberOfSessions * 15}{" "}
            mins
          </p>
        </div>

        <div className="mt-3">
          <h4 className="text-xl font-bold mb-1">💳 Payment</h4>
          <p>
            <strong>Status:</strong>{" "}
            <i>{utils.toTitleCase(booking.paymentStatus)}</i>
          </p>
          <p>
            <strong>Amount:</strong> ₹{booking.totalCost.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          className="block focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 mt-5"
          onClick={() => navigate("/")}
        >
          Go to Dashboard
        </button>

        <button
          className="block focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 mt-5"
          onClick={() => navigate("/account")}
        >
          View My Bookings
        </button>
      </div>
    </div>
  );
};

export default BookingSuccess;
