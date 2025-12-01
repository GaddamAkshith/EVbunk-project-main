import React, { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext.jsx";
import ProviderStationBookingCalendar from "../components/StationDetails/ProviderStationBookingCalendar.jsx";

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

function AdminStationDetails() {
  const { stationId } = useParams();
  const { idToken } = useContext(AuthContext);
  const [station, setStation] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStation = async () => {
      try {
        console.log("Fetching station from:", `${env.VITE_SERVER_API}/stations/${stationId}`);

        const res = await fetch(
          `${env.VITE_SERVER_API}/stations/${stationId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          }
        );

        const data = await res.json();

        if (!data || data.error) {
          setError(data?.error || "Station not found");
          return;
        }

        if (data.reviews && data.reviews.length > 0) {
          const avg =
            data.reviews.reduce((acc, cur) => acc + cur.rating, 0) /
            data.reviews.length;

          data.averageRating = avg.toFixed(1);
        }

        setStation(data);
      } catch (err) {
        console.error("Failed to load station:", err);
        setError("Unable to load station details");
      }
    };

    if (stationId && idToken) {
      fetchStation();
    }
  }, [stationId, idToken]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!station || !idToken) return <p>Loading station details...</p>;

  return (
    <div className="flex-1 px-80 my-5 flex flex-col">
      <h2 className="text-3xl font-semibold mb-3">{station.name}</h2>
      <hr className="border border-gray-300 mb-3" />

      <div className="flex gap-5">
        <div className="p-5 my-5 shadow-xl rounded-xs flex-1">
          <h3 className="text-2xl font-semibold mb-3">General</h3>
          <hr className="border border-gray-300 mb-3" />
          <dl>
            <dt className="text-md font-semibold">Address:</dt>
            <dd className="mb-3">
              {station.location?.address}, {station.location?.city},{" "}
              {station.location?.state} {station.location?.zip}
            </dd>

            <dt className="text-md font-semibold">Type:</dt>
            <dd className="mb-3">{station.chargerType}</dd>

            <dt className="text-md font-semibold">Price per Session:</dt>
            <dd className="mb-3">
              {station.pricePerSession?.toLocaleString("en-IN", {
                style: "currency",
                currency: "INR",
              })}
            </dd>

            <dt className="text-md font-semibold">Description:</dt>
            <dd className="mb-3">{station.description}</dd>

            <dt className="text-md font-semibold">Rating:</dt>
            <dd className="mb-3">
              {station.averageRating || "No rating"} / 5{" "}
              <span className="text-yellow-500">★</span> (
              {station.reviews?.length || 0} reviews)
            </dd>

            {station.reviews?.length > 0 && (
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
            <dd className="mb-3">{station.isOccupied ? "Yes" : "No"}</dd>

            <dt className="text-md font-semibold">Time Range:</dt>
            <dd className="mb-3">
              {station.availability?.from
                ? formatTime(station.availability.from)
                : "N/A"}{" "}
              to{" "}
              {station.availability?.to
                ? formatTime(station.availability.to)
                : "N/A"}
            </dd>

            <dt className="text-md font-semibold">Days Available:</dt>
            <dd className="mb-3">
              {station.availability?.days?.join(", ") || "N/A"}
            </dd>
          </dl>
        </div>
      </div>

      <div className="p-5 my-5 shadow-xl rounded-xs flex-1">
        <h3 className="text-2xl font-semibold mb-3">Bookings</h3>
        <hr className="border border-gray-300 mb-3" />

        {station.bookings?.length === 0 ? (
          <p>No Bookings Yet!</p>
        ) : (
          <table className="w-full text-md text-left text-white">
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
              {station.bookings.map((booking) => (
                <tr
                  key={booking._id}
                  className="bg-neutral-400 border-b border-white hover:bg-neutral-500"
                >
                  <td className="px-6 py-4">
                    {new Date(booking.startTime).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    {new Date(booking.startTime).toLocaleTimeString()} –{" "}
                    {new Date(booking.endTime).toLocaleTimeString()}
                  </td>
                  <td className="px-6 py-4">{booking.user?._id || "Unknown"}</td>
                  <td className="px-6 py-4">{booking.status}</td>
                  <td className="px-6 py-4">
                    {booking.totalCost?.toLocaleString("en-IN", {
                      style: "currency",
                      currency: "INR",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <hr className="border border-gray-300 mb-3" />
        <ProviderStationBookingCalendar bookings={station.bookings || []} />
      </div>
    </div>
  );
}

export default AdminStationDetails;
