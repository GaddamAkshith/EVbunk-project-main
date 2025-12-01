//View booking information by clicking on dates.

import React from "react";
import GenericModal from "../common/GenericModal.jsx";
import * as utils from "../../helpers/utils.js";

const ProviderStationBookingModal = ({
  open = false,
  handleClose,
  booking
}) => {

  return (
    <>
      <GenericModal
        open={open}
        handleClose={handleClose}
        modalType={"viewBooking"}
        title={"View Booking"}
      >
        {(open && (booking !== null)) &&
          <>
            <div style={{ marginTop: 8 }}>
              <h4 className="text-xl mb-1 font-bold">📍 Station Details</h4>
              <p><strong>Station:</strong> {booking.station ? booking.station.name : "Unknown"}</p>
              {booking.station &&
                <>
                  <p>
                    <strong>Address:</strong> {booking.station.location?.address},{" "}
                    {booking.station.location?.city}, {booking.station.location?.state}{" "}
                    {booking.station.location?.zip}
                  </p>
                  <p>
                    <strong>Charger Type:</strong> {booking.station.chargerType}
                  </p>
                </>
              }
            </div>

            <div style={{ marginTop: 8 }}>
              <h4 className="text-xl mb-1 font-bold">📆 Booking Details</h4>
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
                <strong>Total Duration:</strong> {booking.numberOfSessions * 15} mins
              </p>
            </div>

            <div style={{ marginTop: 8 }}>
              <h4 className="text-xl mb-1 font-bold">💳 Payment</h4>
              <p>
                <strong>Status:</strong> <i>{utils.toTitleCase(booking.paymentStatus)}</i>
              </p>
              <p>
                <strong>Amount:</strong> ₹{booking.totalCost?.toFixed(2)}
              </p>
            </div>

            <div style={{ marginTop: 8 }}>
              <h4 className="text-xl mb-1 font-bold">User</h4>
              <p><strong>Name:</strong> {booking.user ? `${booking.user.firstName} ${booking.user.lastName}` : "Unknown"}</p>
              {booking.user &&
                <>
                  <p><strong>Email:</strong> {booking.user.email}</p>
                  <p><strong>Vehicle:</strong> {booking.user.vehicleType}</p>
                </>
              }
            </div>
          </>
        }
      </GenericModal>
    </>
  );
};

export default ProviderStationBookingModal;