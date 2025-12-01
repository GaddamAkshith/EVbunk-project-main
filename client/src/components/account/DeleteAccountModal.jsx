import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {firebaseDataFunctions, usersDataFunctions} from "../../data";
import GenericModal from "../common/GenericModal";

const DeleteAccountModal = ({
  open = false,
  id,
  role,
  handleClose
}) => {
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  const handleDeleteClick = async () => {
    let idToken = await firebaseDataFunctions.getFirebaseIdToken();
    try {
      await firebaseDataFunctions.deleteUserFirebase();
      await usersDataFunctions.deleteUser(id, idToken);
      navigate("/login");
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  return (
    <>
      <GenericModal
        open={open}
        handleClose={handleClose}
        modalType={"deleteAccount"}
        title={"Delete Confirmation"}
      >
        {open &&
          <>
            {error && <p className="text-red-600">Error: {error}.</p>}

            <p>Are you sure you want to delete your account? <strong>This action is irreversible.</strong></p>
            {(role === "provider") &&
              <p className="mt-3 font-bold"><p className="text-red-600 inline">WARNING:</p> IF YOU STILL HAVE EARNINGS, PLEASE WITHDRAW THEM NOW, OTHERWISE THEY WILL BE LOST.</p>
            }

            <button className="block focus:outline-none text-white bg-red-700 hover:bg-red-600 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 mt-5"
              onClick={handleDeleteClick}
            >Delete Account</button>
          </>
        }
      </GenericModal>
    </>
  );
};

export default DeleteAccountModal;