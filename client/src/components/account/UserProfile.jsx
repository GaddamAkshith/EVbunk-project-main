import { useState } from "react";
import { Link } from "react-router-dom";
import UpdateAccountModal from "./UpdateAccountModal.jsx";
import PersonalBookingCalendar from "./PersonalBookingCalendar.jsx";
import * as utils from "../../helpers/utils.js";

const UserProfile = ({ firebaseUser, mongoUser }) => {
  let provider = mongoUser.role === "provider";

  let [openUpdate, setOpenUpdate] = useState(false);

  return (
    <>
      <UpdateAccountModal
        open={openUpdate}
        handleClose={() => setOpenUpdate(false)}
        mongoUser={mongoUser}
      />

      <div className="bg-gray-100 p-3 rounded-2xl">
        <h1 className="text-6xl mb-2">
          {mongoUser.firstName} {mongoUser.lastName}
        </h1>
        <p className="text-sm">{mongoUser.email}</p>

        {!provider && (
          <>
            <h2 className="text-2xl mt-4 font-semibold">Default Vehicle:</h2>
            <p className="text-xl">
              {utils.toTitleCase(mongoUser.vehicleType)}
            </p>
          </>
        )}

        <button
          className="block focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 mt-5"
          onClick={() => setOpenUpdate(true)}
        >
          Edit Account
        </button>
      </div>

      {!provider && (
        <div className="bg-gray-100 p-3 rounded-2xl mt-3">
          <h2 className="text-2xl font-semibold mb-3">Bookings</h2>
          <hr className="border border-gray-300 mb-3" />

          <PersonalBookingCalendar bookings={mongoUser.bookings} />
        </div>
      )}

      {provider && (
        <div className="bg-gray-100 p-3 rounded-2xl mt-3">
          <h2 className="text-2xl font-semibold mb-3">Stations</h2>
          <hr className="border border-gray-300 mb-3" />

          <ul className="flex-col gap-3 max-w-md divide-y divide-gray-300">
            {mongoUser.stations.map((station) => (
              <li key={station._id}>
                <div className="flex-1 min-w-0">
                  <Link
                    className="text-sm font-medium truncate text-blue-800 hover:text-blue-600 underline"
                    to={`/stations/${station._id}`}
                  >
                    {station.name}
                  </Link>
                  <p className="text-sm italic text-gray-500 truncate">
                    {station.location.address}, {station.location.city},{" "}
                    {station.location.state}
                  </p>
                  <p className="text-sm">
                    Status:{" "}
                    <span className="inline text-sm items-center font-bold text-gray-900">
                      {station.isActive ? "Active" : "Inactive"}
                    </span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};

export default UserProfile;
