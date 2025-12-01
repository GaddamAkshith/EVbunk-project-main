import { useContext, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

import { firebaseDataFunctions } from "../data";
import { getAllStationsForAdmin } from "../data/admin";

const AdminManageStations = () => {
  const navigate = useNavigate();
  const { firebaseUser, mongoUser, loading, setMongoUser } =
    useContext(AuthContext);
  const [stations, setStations] = useState([]);

  const [isDeleteCalled, setIsDeleteCalled] = useState(false);
  const [isActiveCalled, setIsActiveCalled] = useState(false);
  const [error, setError] = useState();

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const token = await firebaseDataFunctions.getFirebaseIdToken();
        const stationData = await getAllStationsForAdmin(token, mongoUser.id);

        setStations(stationData);
      } catch (error) {
        console.log(error);
      }
    };
    fetchStations();
  }, [mongoUser.id, isDeleteCalled, isActiveCalled]);

  // const handleDeleteStation = async (stationId) => {
  //   setIsDeleteCalled(true);
  //   const token = await firebaseDataFunctions.getFirebaseIdToken();

  //   try {
  //     let respomse = await providerDataFunctions.deleteStationForProvider(
  //       token,
  //       stationId
  //     );

  //     if (!respomse?.deleted) {
  //       setError(respomse.message);
  //     } else {
  //       setError();
  //     }
  //   } catch (error) {
  //     setError("Some error occured, please try later!");
  //     throw Error("Delete station failed");
  //   } finally {
  //     setIsDeleteCalled(false);
  //   }
  // };
  // const handleToggleActiveStation = async (stationId) => {
  //   setIsActiveCalled(true);
  //   const token = await firebaseDataFunctions.getFirebaseIdToken();

  //   try {
  //     let respomse = await providerDataFunctions.toggleActiveForProvider(
  //       token,
  //       stationId
  //     );
  //   } catch (error) {
  //     setError("Some error occured, please try later!");
  //     throw Error("Toggle station failed");
  //   } finally {
  //     setIsActiveCalled(false);
  //   }
  // };

  return (
    <>
      <div className="flex gap-5 px-16 py-2">
        <div className="p-5 my-5 shadow-xl rounded-xs flex-1 min-h-full">
          <h3 className="text-2xl font-semibold mb-3">Stations</h3>
          <hr className="border border-gray-300 mb-3" />
          <p
            onClick={() => setError()}
            className={`${
              error ? "block" : "hidden"
            } bg-red-200 rounded-xs p-2 text-red-700 font-semibold `}
          >
            {error ? error : "No Error"}
          </p>
          {stations.length > 0 ? (
            <ul className="max-full divide-y divide-gray-300">
              {stations.map((station) => (
                <li
                  className="pb-3 hover:bg-gray-300 transition-all duration-150 ease-in-out rounded-xs p-2 cursor-pointer"
                  key={station._id}
                >
                  <Link to={station._id}>
                    <div className="flex items-center space-x-4 rtl:space-x-reverse">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {station.name}
                        </p>
                        <p className="text-sm italic text-gray-500 truncate">
                          {station.location.address}, {station.location.city},{" "}
                          {station.location.state}
                        </p>
                      </div>
                      {/* <div
                        onClick={(e) => {
                          e.preventDefault();
                          handleToggleActiveStation(station._id);
                        }}
                        className={`px-2 py-1 my-1 border ${
                          station.isActive
                            ? "border-green-400 bg-green-100 hover:bg-green-200"
                            : "border-gray-400 bg-gray-100 hover:bg-gray-200"
                        }  cursor-pointer rounded-lg`}
                      >
                        {isActiveCalled
                          ? "Wait..."
                          : station.isActive
                          ? "Active"
                          : "Inactive"}
                      </div>
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`edit-station/${station._id}`);
                        }}
                        className="px-2 py-1 my-1 border border-blue-400 bg-blue-100 hover:bg-blue-200 cursor-pointer rounded-lg"
                      >
                        Edit
                      </div>
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          handleDeleteStation(station._id);
                        }}
                        className="px-2 py-1 my-1 border border-red-400 bg-red-100 hover:bg-red-200 cursor-pointer rounded-lg"
                      >
                        {isDeleteCalled ? "Wait..." : "Delete"}
                      </div> */}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>No Stations yet. Click Add Station to get Started!</p>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminManageStations;
