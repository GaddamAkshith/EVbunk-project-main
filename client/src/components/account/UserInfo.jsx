import { useState } from "react";
import DeleteAccountModal from "./DeleteAccountModal";

const UserInfo = ({ firebaseUser, mongoUser }) => {
  const [deleteOpen, setDeleteOpen] = useState(false);
  console.log(mongoUser);

  return (
    <>
      <div>
        <DeleteAccountModal
          open={deleteOpen}
          id={mongoUser.id}
          role={mongoUser.role}
          handleClose={() => setDeleteOpen(false)}
        />

        <h2 className="text-2xl font-semibold mb-3">Info</h2>

        <p>Account Created: {firebaseUser.metadata.creationTime}</p>
        <p className="mt-1">
          Last Login: {firebaseUser.metadata.lastSignInTime}
        </p>
        <p className="mt-1">Verified: {String(firebaseUser.emailVerified)}</p>

        <button
          className="block focus:outline-none text-white bg-red-700 hover:bg-red-600 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 mt-5"
          onClick={() => setDeleteOpen(true)}
        >
          Delete Account
        </button>
      </div>
    </>
  );
};

export default UserInfo;
