//Calendar of bookings for individual users.

import { useState } from "react";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "react-big-calendar/lib/addons/dragAndDrop/styles.scss";
import { Calendar, momentLocalizer } from "react-big-calendar";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";
import moment from "moment";
import * as utils from "../../helpers/utils.js";
import BookingModal from "./BookingModal.jsx";
import MoveBookingModal from "./MoveBookingModal.jsx";
import CancelBookingModal from "./CancelBookingModal.jsx";
import {
  bookingDataFunctions,
  firebaseDataFunctions,
} from "../../data/index.js";

const DragAndDropCalendar = withDragAndDrop(Calendar);
const localizer = momentLocalizer(moment);

const bookingToEvent = (booking, id) => {
  let plural =
    booking?.numberOfSessions === 1
      ? `ession`
      : `essions (${booking.numberOfSessions})`;

  if (booking?.status === "pending" || booking?.status === "cancelled")
    plural = `(${utils.toTitleCase(booking.status)}) S` + plural;
  else plural = "S" + plural;

  let start = new Date(booking?.startTime);
  let end = new Date(booking?.endTime);

  return {
    id,
    title: `${plural} at ${booking?.station?.name}`,
    start,
    end,
    status: booking?.status,
    _booking: booking,
  };
};

//Ensures that a move is possible - locally. Any conflicts with reservations
//made by other users are handled afterwards.
const validateEventMove = (id, title, start, end, events) => {
  for (let event of events) {
    if (event.id === id) continue;

    if (
      (end > event.start && end <= event.end) ||
      (start >= event.start && start < event.end) ||
      (start <= event.start && end >= event.end)
    )
      throw `Cannot move "${title}" to ${utils.dateToTime(
        start
      )} - ${utils.dateToTime(end)}: conflict with "${
        event.title
      }" at ${utils.dateToTime(event.start)} - ${utils.dateToTime(event.end)}.`;

    let now = new Date();
    if (start < now) throw `"${title}" cannot start in the past.`;
  }
};

const PersonalBookingCalendar = ({ bookings }) => {
  ///////////////////Helpers

  const makeNewEvents = (events, new_booking) => {
    let new_events = [];
    for (let event of events) {
      if (event._booking._id !== new_booking._id) {
        new_events.push(event);
        continue;
      }
      if (new_booking.status === "cancelled") continue;

      new_booking.station = event._booking.station;
      let new_event = bookingToEvent(new_booking, event.id);
      new_events.push(new_event);
    }
    return new_events;
  };

  let filtered = bookings.filter((booking) => {
    return booking.status !== "cancelled";
  });
  const [events, setEvents] = useState(filtered.map(bookingToEvent));

  ///////////////////Modals

  ///////////Booking Info

  const [infoOpen, setInfoOpen] = useState(false);
  const [viewInfo, setViewInfo] = useState(null); //Set once event is clicked
  const [infoError, setInfoError] = useState(null);

  const [cancelOkOpen, setCancelOkOpen] = useState(false);

  const handleInfoClose = () => {
    setInfoOpen(false);
    setViewInfo(null);
  };

  //On click, show booking information
  const handleSelectEvent = (event) => {
    setInfoOpen(true);
    setViewInfo(event._booking);
  };

  const handleInfoCheckIn = async () => {
    let idToken = await firebaseDataFunctions.getFirebaseIdToken();
    try {
      let res = await bookingDataFunctions.checkInBooking(
        viewInfo._id,
        idToken
      );

      if (res.status !== 200) {
        setInfoError(res.data.error);
        return;
      }
      let new_events = makeNewEvents(events, res.data);

      setInfoOpen(false);
      setInfoError(null);
      setEvents(new_events);
    } catch (e) {
      setInfoError(e.response.data.error);
      return;
    }
  };

  const handleInfoCancel = async () => {
    let idToken = await firebaseDataFunctions.getFirebaseIdToken();
    try {
      let res = await bookingDataFunctions.cancelBooking(viewInfo._id, idToken);

      if (res.status !== 200) {
        setInfoError(res.data.error);
        return;
      }
      let new_events = makeNewEvents(events, res.data);

      setInfoOpen(false);
      setInfoError(null);
      setEvents(new_events);
      setCancelOkOpen(true);
    } catch (e) {
      setInfoError(e.response.data.error);
      return;
    }
  };

  ///////////Move Confirmation

  const [moveOpen, setMoveOpen] = useState(false);
  const [movedEvent, setMovedEvent] = useState(null);
  const [newStart, setNewStart] = useState(null);
  const [newEnd, setNewEnd] = useState(null);
  const [sameDate, setSameDate] = useState(false);
  const [moveError, setMoveError] = useState(null); //[isConflict, errorMessage]

  //Cancel submission
  const handleMoveClose = () => {
    setMoveOpen(false);
    setMoveError(false);
  };

  const handleMoveSubmit = async () => {
    let idToken = await firebaseDataFunctions.getFirebaseIdToken();
    try {
      let res = await bookingDataFunctions.moveBooking(
        movedEvent._booking._id,
        newStart,
        idToken
      );

      if (res.status !== 200) {
        let isConflict = res.status === 409;
        let errorMessage = res.data.error;
        setMoveError([isConflict, errorMessage]);
        return;
      }

      //Update event data
      let new_events = makeNewEvents(events, res.data);

      setMoveOpen(false);
      setMoveError(null);
      setEvents(new_events);
    } catch (e) {
      if (e.status !== 200) {
        let isConflict = e.status === 409;
        let errorMessage = e.response.data.error;
        setMoveError([isConflict, errorMessage]);
        return;
      }
    }
  };

  ///////////////////Calendar customization

  const handleEventStyle = (event) => {
    let style = {
      backgroundColor: "#016630", //Confirmed (green)
    };

    let now = new Date();

    if (event.status === "cancelled")
      style.display = "none"; //Cancelled (invisible)
    else if (now < event.start && event.status === "pending") {
      style.backgroundColor = "#ffe600"; //Pending (yellow)
      style.color = "#000000";
    } else if (
      now > event.start &&
      now < event.end &&
      event.status === "inProgress"
    )
      style.backgroundColor = "#ff8400"; //Ongoing (orange)
    else if (now > event.end || event.status === "completed")
      style.backgroundColor = "#969696"; //Finished (grey)

    return { style };
  };

  const handleMoveEvent = ({
    event,
    start,
    end,
    droppedOnAllDaySlot = false,
  }) => {
    if (
      event.start.getTime() === start.getTime() &&
      event.end.getTime() === end.getTime()
    )
      return;

    if (droppedOnAllDaySlot) {
      alert(`Cannot extend time of "${event.title}".`);
      return;
    }

    try {
      validateEventMove(event.id, event.title, start, end, events);
    } catch (e) {
      alert(e);
      return;
    }

    setMovedEvent(event);
    setNewStart(start);
    setNewEnd(end);
    setMoveOpen(true);
    setSameDate(
      event.start.toLocaleDateString() === start.toLocaleDateString()
    );
    setMoveError(false);
  };

  const handleEventMovable = (event) => {
    let now = new Date();
    if ((now > event.start && now < event.end) || event.status === "inProgress")
      return false; //Ongoing
    else if (now > event.end || event.status === "completed") return false; //Finished
    return true;
  };

  return (
    <>
      <BookingModal
        open={infoOpen}
        handleClose={handleInfoClose}
        booking={viewInfo}
        infoError={infoError}
        onCheckIn={handleInfoCheckIn}
        onCancel={handleInfoCancel}
      />

      <CancelBookingModal
        open={cancelOkOpen}
        handleClose={() => setCancelOkOpen(false)}
      />

      <MoveBookingModal
        open={moveOpen}
        handleClose={handleMoveClose}
        event={movedEvent}
        newStart={newStart}
        newEnd={newEnd}
        sameDate={sameDate}
        moveError={moveError}
        onSubmit={handleMoveSubmit}
      />

      <DragAndDropCalendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: 500 }}
        eventPropGetter={handleEventStyle}
        onSelectEvent={handleSelectEvent}
        dayLayoutAlgorithm={"overlap"}
        resizable={false}
        onEventDrop={handleMoveEvent}
        draggableAccessor={handleEventMovable}
      />
    </>
  );
};

export default PersonalBookingCalendar;
