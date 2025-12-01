import React from "react";
import GenericModal from "../common/GenericModal.jsx";
import * as utils from "../../helpers/utils.js";

const MoveBookingModal = ({
  open = false,
  handleClose,
  event,
  newStart,
  newEnd,
  sameDate,
  moveError = null,
  onSubmit
}) => {
  let [isConflict, errorMessage] = moveError ? moveError : [false, null];

  return (
    <GenericModal
      open={open}
      handleClose={handleClose}
      modalType={"moveBooking"}
      title={"Reschedule Confirmation"}
    >
      {open &&
        <>
          {moveError &&
            <div className="mb-3">
              <p className="text-red-600">Error: {errorMessage}.</p>
              {isConflict &&
                <p className="text-red-600">Try booking directly at <a className="text-blue-800 hover:text-blue-600" href={`/stations/${event._booking.station._id}`}>{event._booking.station.name}</a>.</p>
              }
            </div>
          }

          {sameDate ?
            <p>The following action will move "{event.title}" from the {utils.dateToTime(event.start)} - {utils.dateToTime(event.end)} timeslot to the {utils.dateToTime(newStart)} - {utils.dateToTime(newEnd)} timeslot.</p> :
            <p>The following action will move "{event.title}" from the {utils.dateToTime(event.start)} - {utils.dateToTime(event.end)} timeslot ({event.start.toLocaleDateString()}) to the {utils.dateToTime(newStart)} - {utils.dateToTime(newEnd)} timeslot ({newStart.toLocaleDateString()}).</p>
          }
          <p>Are you sure you want to continue?</p>

          <div className="flex gap-3">
            <button className="block focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 mt-5"
              onClick={onSubmit}
            >Submit</button>

            <button className="block focus:outline-none text-white bg-red-700 hover:bg-red-600 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 mt-5"
              onClick={handleClose}
            >Cancel</button>
          </div>
        </>
      }
    </GenericModal>
  );
};

export default MoveBookingModal;