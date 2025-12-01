//Calendar of bookings for providers to view.

import {useState} from "react";
import 'react-big-calendar/lib/css/react-big-calendar.css';
import "react-big-calendar/lib/addons/dragAndDrop/styles.scss";
import {Calendar, momentLocalizer} from "react-big-calendar";
import moment from "moment";
import * as utils from "../../helpers/utils.js";
import ProviderStationBookingModal from "./ProviderStationBookingModal.jsx";

const localizer = momentLocalizer(moment);

const bookingToEvent = (booking, id) => {
  let plural = (booking.numberOfSessions === 1) ? `ession` : `essions (${booking.numberOfSessions})`;

  if (booking.status === "pending" || booking.status === "cancelled")
    plural = `(${utils.toTitleCase(booking.status)}) S` + plural;
  else
    plural = "S" + plural;

  let start = new Date(booking.startTime);
  let end = new Date(booking.endTime);

  let name = booking.station ? booking.station.name : "Unknown";

  return {
    id,
    title: `${plural} at ${name}`,
    start,
    end,
    status: booking.status,
    _booking: booking
  }
};


const ProviderStationBookingCalendar = ({bookings}) => {

  ///////////////////Helpers

  // const makeNewEvents = (events, new_booking) => {
  //   let new_events = [];
  //   for (let event of events) {
  //     if (event._booking._id !== new_booking._id) {
  //       new_events.push(event);
  //       continue;
  //     }

  //     new_booking.station = event._booking.station;
  //     let new_event = bookingToEvent(new_booking, event.id);
  //     new_events.push(new_event);
  //   }
  //   return new_events;
  // };

  const [events, setEvents] = useState(bookings.map(bookingToEvent));

  ///////////////////Modals

  ///////////Booking Info

  const [infoOpen, setInfoOpen] = useState(false);
  const [viewInfo, setViewInfo] = useState(null); //Set once event is clicked

  const handleInfoClose = () => {
    setInfoOpen(false);
    setViewInfo(null);
  };

  //On click, show booking information
  const handleSelectEvent = (event) => {
    setInfoOpen(true);
    setViewInfo(event._booking);
  };

  ///////////////////Calendar customization

  const handleEventStyle = (event) => {
    let style = {
      backgroundColor: "#016630" //Confirmed (green)
    };

    let now = new Date();

    if (event.status === "cancelled")
      style.backgroundColor = "#4f4f4f"; //Cancelled (dark grey)
    else if (now < event.start && event.status === "pending") {
      style.backgroundColor = "#ffe600"; //Pending (yellow)
      style.color = "#000000";
    }
    else if ((now > event.start && now < event.end) && event.status === "inProgress")
      style.backgroundColor = "#ff8400"; //Ongoing (orange)
    else if (now > event.end || event.status === "completed")
      style.backgroundColor = "#969696"; //Finished (grey)

    return {style};
  };

  return (
    <>
      <ProviderStationBookingModal
        open={infoOpen}
        handleClose={handleInfoClose}
        booking={viewInfo}
      />

      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{height: 500}}
        eventPropGetter={handleEventStyle}
        onSelectEvent={handleSelectEvent}
        dayLayoutAlgorithm={"overlap"}
      />
    </>
  );
};

export default ProviderStationBookingCalendar;