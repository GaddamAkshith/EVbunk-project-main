import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import ProviderStationBookingCalendar from "../components/StationDetails/ProviderStationBookingCalendar.jsx";
import { firebaseDataFunctions, providerDataFunctions } from "../data";
import Select from "../components/common/Select";
import Pagination from "../components/common/Pagination.jsx";

const env = import.meta.env;

const formatTime = (timeStr) => {
  const [hour, minute] = timeStr.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute);
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

function ProviderStationDetails() {
  const navigate = useNavigate();

  const { stationId } = useParams();
  const { idToken } = useContext(AuthContext);
  const [station, setStation] = useState(null);

  const [bookings, setBookings] = useState([]);
  const [bookingMeta, setBookingMeta] = useState(null);
  const [bookingPage, setBookingPage] = useState(1);
  const [sortBy, setSortBy] = useState("startTime");
  const [orderBy, setOrderBy] = useState("desc");
  const [isStatusChange, setIsStatusChange] = useState(false);

  useEffect(() => {
    const fetchStation = async () => {
      try {
        const baseURL = env.VITE_SERVER_API.replace(/\/$/, ''); // Remove trailing slash
        const res = await fetch(
          `${baseURL}/stations/${stationId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          }
        );
        const data = await res.json();
        if (data.reviews && data.reviews.length > 0) {
          data.averageRating =
            data.reviews.reduce((acc, cur) => cur.rating + acc, 0) /
            data.reviews.length;
          data.averageRating = data.averageRating.toFixed(1);
        }
        setStation(data);
      } catch (err) {
        console.error("Failed to load station:", err);
        setStation(null); // Set to null on error
      }
    };

    if (stationId && idToken) {
      fetchStation();
    }
  }, [stationId, idToken]);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const baseURL = env.VITE_SERVER_API.replace(/\/$/, ''); // Remove trailing slash
        const res = await fetch(
          `${baseURL}/bookings/by-station/${stationId}?page=${bookingPage}&limit=10&sortBy=${sortBy}&orderBy=${orderBy}`,
          {
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          }
        );
        const data = await res.json();
        setBookings(data.results || []);
        setBookingMeta(data.meta);
      } catch (error) {
        console.error("Failed to fetch bookings:", error);
        setBookings([]);
        setBookingMeta(null);
      }
    };

    if (stationId && idToken) {
      fetchBookings();
    }
  }, [stationId, idToken, bookingPage, sortBy, orderBy, isStatusChange]);

  const deleteStation = async () => {
    const token = await firebaseDataFunctions.getFirebaseIdToken();
    try {
      await providerDataFunctions.deleteStationForProvider(
        token,
        station?._id || stationId
      );
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    }
  }

  if (!station || !idToken) return <p>Loading station details...</p>;

  const handleBookingStatusClicked = async (updatedObj, bookingId) => {
    setIsStatusChange(true);
    const token = await firebaseDataFunctions.getFirebaseIdToken();

    try {
      await providerDataFunctions.toggleBookingStatusForProvider(
        token,
        updatedObj,
        bookingId
      );
    } catch {
      console.error("Some error occured, please try later!");
      throw Error("Toggle booking failed");
    } finally {
      setIsStatusChange(false);
    }
  };

  return (
    <div className="flex-1 px-80 my-5 flex flex-col">
      <h2 className="text-3xl font-semibold mb-3">{station.name}</h2>
      <hr className="border border-gray-300 mb-3" />
      <br></br>
      <div className="flex justify-end">
        <button
          className="me-5 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
          onClick={() => navigate("/edit-station/" + (station?._id || stationId))}
        >
          Edit
        </button>
        <button
          className="focus:outline-none text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
          onClick={() => deleteStation()}
        >
          Delete
        </button>
      </div>
      <div className="flex gap-5">
        <div className="p-5 my-5 shadow-xl rounded-xs flex-1">
          <h3 className="text-2xl font-semibold mb-3">General</h3>
          <hr className="border border-gray-300 mb-3" />
          <dl>
            <dt className="text-md font-semibold">Address:</dt>
            <dd className="mb-3">
              {station?.location?.address || "No address"}, {station?.location?.city || ""},{" "}
              {station?.location?.state || ""} {station?.location?.zip || ""}
            </dd>
            <dt className="text-md font-semibold">Type:</dt>
            <dd className="mb-3">{station?.chargerType || "N/A"}</dd>
            <dt className="text-md font-semibold">Price per Session:</dt>
            <dd className="mb-3">
              ₹{station?.pricePerSession?.toFixed(2) || "N/A"}
            </dd>
            <dt className="text-md font-semibold">Description:</dt>
            <dd className="mb-3">{station?.description || "No description"}</dd>
            <dt className="text-md font-semibold">Rating:</dt>
            <dd className="mb-3">
              {station?.averageRating || "N/A"} / 5{" "}
              <span className="text-yellow-500">★</span> (
              {station?.reviews?.length || 0} reviews)
            </dd>
            {(station?.reviews?.length || 0) > 0 && (
              <Link
                to={`/stations/${station._id}/reviews`}
                className="font-medium text-blue-600 dark:text-blue-500 hover:font-bold"
              >
                View Reviews
              </Link>
            )}
          </dl>
        </div>

        <div className="p-5 my-5 shadow-xl rounded-xs flex-1">
          <h3 className="text-2xl font-semibold mb-3">Availability</h3>
          <hr className="border border-gray-300 mb-3" />
          <dl>
            <dt className="text-md font-semibold">Occupied:</dt>
            <dd className="mb-3">{station?.isOccupied ? "Yes" : "No"}</dd>
            <dt className="text-md font-semibold">Time Range:</dt>
            <dd className="mb-3">
              {station?.availability?.from ? formatTime(station.availability.from) : "N/A"} to{" "}
              {station?.availability?.to ? formatTime(station.availability.to) : "N/A"}
            </dd>
            <dt className="text-md font-semibold">Days Available:</dt>
            <dd className="mb-3">{station?.availability?.days?.join(", ") || "N/A"}</dd>
          </dl>
        </div>
      </div>

      <div className="p-5 my-5 shadow-xl rounded-xs flex-1">
        <h3 className="text-2xl font-semibold mb-3">Bookings</h3>
        <hr className="border border-gray-300 mb-3" />

        <div className="flex gap-4 items-end mb-4">
          <Select
            label="Sort By"
            name="sortBy"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setBookingPage(1);
            }}
            options={[
              { label: "Date", value: "startTime" },
              { label: "Total Cost", value: "totalCost" },
            ]}
          />

          <Select
            label="Order"
            name="orderBy"
            value={orderBy}
            onChange={(e) => {
              setOrderBy(e.target.value);
              setBookingPage(1);
            }}
            options={[
              { label: "Descending", value: "desc" },
              { label: "Ascending", value: "asc" },
            ]}
          />
        </div>

        {bookings && bookings.length === 0 ? (
          <p className="mb-2"> No Bookings Yet!</p>
        ) : (
          <table className="w-full text-md text-left rtl:text-right text-white">
            <thead className="uppercase bg-green-800">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Reservation</th>
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Total Cost</th>
              </tr>
            </thead>
            <tbody>
              {bookings && bookings.map((booking) => (
                <tr
                  className="bg-neutral-400 border-b border-white hover:bg-neutral-500"
                  key={booking._id}
                >
                  <td className="px-6 py-4">
                    {new Date(booking.startTime).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    {new Date(booking.startTime).toLocaleTimeString()} to{" "}
                    {new Date(booking.endTime).toLocaleTimeString()}
                  </td>
                  <td className="px-6 py-4">
                    {booking.user?.firstName
                      ? `${booking.user.firstName} ${booking.user?.lastName || ""}`
                      : booking.user?.email || booking.user?._id || "Unknown"}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div
                      className="focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 text-xs font-medium rounded-lg p-2 m-1 cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        if (booking?.status === "pending") {
                          handleBookingStatusClicked(
                            { status: "confirmed" },
                            booking._id
                          );
                        }
                      }}
                    >
                      {isStatusChange ? "Wait..." : booking?.status}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    ₹{booking.totalCost?.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {bookingMeta?.totalPages > 1 && (
          <div className="mt-4">
            <Pagination
              page={bookingMeta.page}
              totalPages={bookingMeta.totalPages}
              onPageChange={setBookingPage}
            />
          </div>
        )}

        <hr className="border border-gray-300 mb-3" />
        <ProviderStationBookingCalendar bookings={station?.bookings || []} />
      </div>
    </div>
  );
}

export default ProviderStationDetails;
