import React from "react";
import GenericModal from "../common/GenericModal";

const CancelBookingModal = ({
  open = false,
  handleClose
}) => {

  return (
    <>
      <GenericModal
        open={open}
        handleClose={handleClose}
        modalType={"bookingCancelled"}
        title={"Booking Cancelled"}
      >
        <p>Booking has been successfully cancelled.</p>
        <p>Payment has been refunded.</p>

        <button className="block focus:outline-none focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 bg-blue-800 hover:bg-blue-700 text-white mt-3"
          onClick={handleClose}
        >OK</button>
      </GenericModal>
    </>
  );
};

export default CancelBookingModal;