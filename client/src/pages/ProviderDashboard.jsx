import { useContext, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import RevenueChart from "../components/charts/RevenueChart";
import BookingChart from "../components/charts/BookingChart";
import { providerDataFunctions, firebaseDataFunctions } from "../data";
import ProviderStationBookingCalendar from "../components/StationDetails/ProviderStationBookingCalendar.jsx";
import EarningsSummary from "../components/Dashboard/EarningsSummary.jsx";

const STATION_PAGE_SIZE = 5;

const ProviderDashboard = () => {
  const navigate = useNavigate();
  const { mongoUser, setMongoUser } =
    useContext(AuthContext);
  const [stations, setStations] = useState([]);
  const [bookingData, setBookingData] = useState([]);
  const [bookings, setBookings] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [isDeleteCalled, setIsDeleteCalled] = useState(false);
  const [isActiveCalled, setIsActiveCalled] = useState(false);
  const [error, setError] = useState();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const token = await firebaseDataFunctions.getFirebaseIdToken();
        const stationData = await providerDataFunctions.getStationsFromProvider(
          token,
          mongoUser.id
        );
        const revenueData = await providerDataFunctions.getRevenueFromProvider(
          token,
          mongoUser.id
        );

        const dataBooking = stationData.map((station) => {
          return { name: station.name, bookings: station.bookings.length };
        });

        let all_bookings = [];
        for (let station of stationData) {
          let books = station.bookings;
          for (let book of books) book.station = station;
          all_bookings = all_bookings.concat(books);
        }

        setStations(stationData);
        setBookingData(dataBooking);
        setBookings(all_bookings);
        setRevenueData(revenueData.earnings);
      } catch (error) {
        console.log(error);
      }
    };
    fetchStations();
  }, [mongoUser.id, isDeleteCalled, isActiveCalled]);

  const handleDeleteStation = async (stationId) => {
    setIsDeleteCalled(true);
    const token = await firebaseDataFunctions.getFirebaseIdToken();

    try {
      const response = await providerDataFunctions.deleteStationForProvider(
        token,
        stationId
      );

      if (!response?.deleted) {
        setError(response.message);
      } else {
        setError();
        setIndex(0);
      }
    } catch (error) {
      setError(error.response?.data?.message || error.message);
      throw Error("Delete station failed");
    } finally {
      setIsDeleteCalled(false);
    }
  };
  const handleToggleActiveStation = async (stationId) => {
    setIsActiveCalled(true);
    const token = await firebaseDataFunctions.getFirebaseIdToken();

    try {
      await providerDataFunctions.toggleActiveForProvider(
        token,
        stationId
      );
    } catch (error) {
      setError(error.response?.data?.message || error.message);
      throw Error("Toggle station failed");
    } finally {
      setIsActiveCalled(false);
    }
  };

  const start = index * STATION_PAGE_SIZE;
  let end = index * STATION_PAGE_SIZE + STATION_PAGE_SIZE;
  end = end > stations.length ? stations.length : end;

  // console.log(start + " " + end)
  // console.log(stations.slice(start, end));

  return (
    <>
      <div className="flex-1 px-30 my-5">
        <h2 className="text-3xl font-semibold mb-3">Provider Dashboard</h2>
        <hr className="border border-gray-300 mb-3" />
        <p>
          Welcome, Provider. You can manage stations, withdraw your earnings,
          view revenue, and other metrics.
        </p>
        <br></br>

        <EarningsSummary
          mongoUser={mongoUser}
          onWithdrawSuccess={(updatedFields) => {
            setMongoUser((prev) => ({
              ...prev,
              ...updatedFields,
            }));
          }}
        />

        <div className="flex gap-5">
          <div className="flex gap-5 flex-col min-w-0 flex-1">
            <div className="p-5 my-5 shadow-xl rounded-xs flex-1">
              <h3 className="text-2xl font-semibold mb-3">Stations</h3>
              <hr className="border border-gray-300 mb-3" />

              <button
                className="focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2"
                onClick={() => navigate("/add-station")}
              >
                Add Station
              </button>
              <p
                onClick={() => setError()}
                className={`${
                  error ? "block" : "hidden"
                } bg-red-200 rounded-xs p-2 text-red-700 font-semibold mb-2`}
              >
                {error ? error : "No Error"}
              </p>
              <div className="flex flex-col">
                {stations.length > 0 ? (
                  <>
                    <ul className="max-full divide-y divide-gray-300 mb-1 flex-1">
                      {stations.slice(start, end).map((station) => (
                        <li
                          className="pb-3 hover:bg-gray-300 transition-all duration-150 ease-in-out rounded-xs p-2 cursor-pointer"
                          key={station._id}
                        >
                          <Link to={"stations/" + station._id}>
                            <div className="flex items-center space-x-4 rtl:space-x-reverse">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">
                                  {station.name}
                                </p>
                                <p className="text-sm italic text-gray-500 truncate">
                                  {station.location.address},{" "}
                                  {station.location.city},{" "}
                                  {station.location.state}
                                </p>
                              </div>
                              <div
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
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigate(`edit-station/${station._id}`);
                                }}
                                className="px-2 py-1 my-1 border border-blue-400 bg-blue-100 hover:bg-blue-200 cursor-pointer rounded-lg"
                              >
                                Edit
                              </button>
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleDeleteStation(station._id);
                                }}
                                className="px-2 py-1 my-1 border border-red-400 bg-red-100 hover:bg-red-200 cursor-pointer rounded-lg"
                              >
                                {isDeleteCalled ? "Wait..." : "Delete"}
                              </button>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="flex justify-between items-end">
                      <p>
                        {start + 1} - {end} of {stations.length}
                      </p>
                      <div className="flex gap-2">
                        {index > 0 && (
                          <button
                            className="px-3 py-2 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-lg rounded-lg text-sm"
                            onClick={() => {
                              setError("");
                              setIndex(index - 1);
                            }}
                          >
                            {"<"}
                          </button>
                        )}
                        {end < stations.length && (
                          <button
                            className="px-3 py-2 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-lg rounded-lg text-sm"
                            onClick={() => {
                              setError("");
                              setIndex(index + 1);
                            }}
                          >
                            {">"}
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <p>No Stations yet. Click Add Station to get Started!</p>
                )}
              </div>
            </div>

            <div className="p-5 my-5 shadow-xl rounded-xs flex-1">
              <h3 className="text-2xl font-semibold mb-3">All Bookings</h3>
              <hr className="border border-gray-300 mb-3" />
              {bookings && (
                <ProviderStationBookingCalendar bookings={bookings} />
              )}
            </div>
          </div>

          <div className="p-5 my-5 shadow-xl rounded-xs flex-1 min-h-full min-w-0">
            <h3 className="text-2xl font-semibold mb-3">Insights</h3>
            <hr className="border border-gray-300 mb-3" />

            <h4 className="text-xl font-md mb-3">Total Revenue (3 Months)</h4>
            <hr className="border border-gray-300 mb-5" />
            {revenueData.every((x) => x.revenue === 0) ? (
              <p className="h-100">No Earnings Yet!</p>
            ) : (
              <div className="min-w-[300px] h-100">
                <RevenueChart data={revenueData} />
              </div>
            )}

            <br></br>

            <h4 className="text-xl font-md mb-3">Most Booked Stations</h4>
            <hr className="border border-gray-300 mb-5" />
            <div className="h-100">
              {!bookingData ||
              bookingData.every((station) => station.bookings === 0) ? (
                <p>No Bookings Yet!</p>
              ) : (
                <BookingChart data={bookingData} />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProviderDashboard;
