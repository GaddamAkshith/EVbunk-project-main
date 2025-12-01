//A generic Modal/popup for most purposes.

import React from "react";
import Modal from "react-modal";

import exit from "../../assets/exit.png";

Modal.setAppElement("#root");
const styles = {
  overlay: {
    zIndex: "99999998",
  },
  content: {
    margin: "auto",
    width: "85%",
    borderRadius: "30px",
    backgroundColor: "white",
    overflow: "hidden",
    zIndex: "99999999",
  },
};

function GenericModal({
  open = false, //Let the modal know if it is even open
  handleClose,
  modalType, //General functionality of this modal
  title,
  children,
}) {
  return (
    <Modal
      isOpen={open}
      name={`${modalType}Modal`}
      content={title}
      style={styles}
    >
      <div className="flex justify-start mb-3">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <button className="w-9 h-9 ml-auto" onClick={handleClose}>
          <img src={exit} alt="exit image"></img>
        </button>
      </div>
      <hr className="mb-3"></hr>

      {children}
    </Modal>
  );
}

export default GenericModal;
