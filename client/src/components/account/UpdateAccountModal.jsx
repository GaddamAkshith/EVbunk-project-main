import React from "react";
import GenericModal from "../common/GenericModal";
import UpdateProfileForm from "../forms/UpdateProfileForm";

//TODO: ADD UPDATE PASSWORD!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
const UpdateAccountModal = ({open = false, handleClose, mongoUser}) => {

  return (
    <>
      <GenericModal
        open={open}
        handleClose={handleClose}
        modalType={"updateAccount"}
        title={"Update Account"}
      >
        {open &&
          <UpdateProfileForm
            mongoUser={mongoUser}
            isProvider={mongoUser.role === "provider"}
          />
        }
      </GenericModal>
    </>
  );
};

export default UpdateAccountModal;