//View booking information by clicking on dates.

import React from "react";
import GenericModal from "../common/GenericModal";
import * as utils from "../../helpers/utils.js";
import { useNavigate } from "react-router-dom";

const BookingModal = ({
  open = false,
  handleClose,
  booking,
  infoError = null,
  onCheckIn,
  onCancel,
}) => {
  const navigate = useNavigate();
  let textStatus = "";
  let canCheckIn = false;
  let canCancel = false;
  let canReview = false;
  // 0: None
  // 1: Never checked in
  // 2: Remained pending
  // 3: Check-in soon
  // 4: Check-in immediately
  let warnIndex = 0;
  let warnings = [
    <></>,
    <p>
      <strong className="text-orange-500">Note: </strong>
      This booking was never checked in. In the future, please check-in your
      bookings at least an hour before the start time.
    </p>,
    <p>
      <strong className="text-orange-500">Note: </strong>
      This booking was never paid for.
    </p>,
    <p>
      <strong className="text-orange-500">Note: </strong>
      Your booking is soon. Please click the check-in button once you have
      arrived.
    </p>,
    <p>
      <strong className="text-red-600">Warning: </strong>
      This booking has not been checked in. Please check-in immediately, or
      cancel and refund the booking.
    </p>,
  ];

  let status = booking?.status;
  let start = new Date(booking?.startTime);
  let end = new Date(booking?.endTime);

  if (booking) {
    let now = new Date();

    if (now > end) textStatus = "Completed";
    else if (status === "inProgress") {
      if (now < start)
        textStatus = "Confirmed (Checked In)";
      else
        textStatus = "In Progress";
    }
    else textStatus = utils.toTitleCase(status);

    const hour = 1000 * 60 * 60;
    //If it is at least an hour before the booking, the booking is confirmed,
    //and the booking is not already complete
    canCheckIn =
      new Date(now.getTime() + hour) >= start &&
      status === "confirmed" &&
      now < end;

    //If the booking has not finished, and has not been checked-in or cancelled
    canCancel = now < end && (status === "pending" || status === "confirmed");

    //If the booking was checked-in and completed, or simply completed
    canReview =
      now > end && (status === "inProgress" || status === "completed");

    if (status === "confirmed") {
      if (now > start && now < end) warnIndex = 4;
      else if (new Date(now.getTime() + hour) >= start && now < end)
        warnIndex = 3;
      else if (now > end) warnIndex = 1;
    } else if (status === "pending") {
      if (now > end) warnIndex = 2;
    }
  }

  return (
    <>
      <GenericModal
        open={open}
        handleClose={handleClose}
        modalType={"viewBooking"}
        title={"View Booking"}
      >
        {open && (booking !== null) && (
          <>
            {infoError && (
              <div>
                <p className="text-red-600">Error: {infoError}.</p>
              </div>
            )}

            <p>
              <strong>Status: </strong>
              {textStatus}
            </p>
            {warnings[warnIndex]}

            <div style={{ marginTop: 8 }}>
              <h4 className="mb-1 font-bold">📍 Station Details</h4>
              <p className="text-sm">
                <strong>Station:</strong> {booking?.station?.name}
              </p>
              <p className="text-sm">
                <strong>Address:</strong> {booking?.station?.location?.address},{" "}
                {booking?.station?.location?.city},{" "}
                {booking?.station?.location?.state}{" "}
                {booking?.station?.location?.zip}
              </p>
              <p className="text-sm">
                <strong>Charger Type:</strong> {booking?.station?.chargerType}
              </p>
            </div>

            <div style={{ marginTop: 8 }}>
              <h4 className="mb-1 font-bold">📆 Booking Details</h4>
              <p className="text-sm">
                <strong>Vehicle Registration Number:</strong>{" "}
                {booking?.vehicleRegNumber} (15 mins each)
              </p>
              <p className="text-sm">
                <strong>Date:</strong>{" "}
                {new Date(booking.startTime).toLocaleDateString()}
              </p>
              <p className="text-sm">
                <strong>Start Time:</strong>{" "}
                {new Date(booking.startTime).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              <p className="text-sm">
                <strong>Sessions:</strong> {booking.numberOfSessions} (15 mins
                each)
              </p>
              <p className="text-sm">
                <strong>Total Duration:</strong> {booking.numberOfSessions * 15}{" "}
                mins
              </p>
            </div>

            <div style={{ marginTop: 8 }}>
              <h4 className="mb-1 font-bold">💳 Payment</h4>
              <p className="text-sm">
                <strong>Status:</strong>{" "}
                <i>{utils.toTitleCase(booking.paymentStatus)}</i>
              </p>
              <p className="text-sm">
                <strong>Amount:</strong> ₹{booking.totalCost?.toFixed(2)}
              </p>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                className={
                  "block focus:outline-none focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 " +
                  (canCheckIn
                    ? "bg-blue-800 hover:bg-blue-700 text-white"
                    : "bg-gray-800 text-gray-400")
                }
                disabled={!canCheckIn}
                onClick={onCheckIn}
              >
                Check In
              </button>

              <button
                className={
                  "block focus:outline-none focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 " +
                  (canCancel
                    ? "bg-red-700 hover:bg-red-600 text-white"
                    : "bg-gray-800 text-gray-400")
                }
                disabled={!canCancel}
                onClick={onCancel}
              >
                Cancel Booking
              </button>
              <button
                className={
                  "block focus:outline-none focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 " +
                  (canReview
                    ? "bg-green-700 hover:bg-green-600 text-white"
                    : "bg-gray-800 text-gray-400")
                }
                disabled={!canReview}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/stations/${booking?.station?._id}/add-review`);
                }}
              >
                Share your experience
              </button>
            </div>
          </>
        )}
      </GenericModal>
    </>
  );
};

export default BookingModal;
