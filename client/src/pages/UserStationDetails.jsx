import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, Navigate } from "react-router-dom";
import StationInfoCard from "../components/StationDetails/StationInfoCard";
import AvailabilityDisplay from "../components/StationDetails/AvailabilityDisplay";
import BookingForm from "../components/StationDetails/BookingForm";
import { AuthContext } from "../contexts/AuthContext";

const env = import.meta.env;

function UserStationDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state?.prefill;

  const { stationId } = useParams();
  const { idToken, mongoUser } = useContext(AuthContext);
  const [station, setStation] = useState(null);

  useEffect(() => {
    const fetchStation = async () => {
      try {
        const baseUrl = env.VITE_SERVER_API.replace(/\/+$/, ""); // Trim trailing slash(s)
        const url = `${baseUrl}/stations/${stationId}`;
        console.log("Fetching station from URL:", url);
        const res = await fetch(
          url,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          }
        );
        const data = await res.json();
        setStation(data);
      } catch (err) {
        console.error("Failed to load station:", err);
      }
    };

    fetchStation();
  }, [stationId, idToken]);

  if (!station || !idToken) return <p>Loading station details...</p>;

  if (station.error) {
    console.error(station.error);
    return <Navigate to="/not-found" />
  }

  return (
    <div className="station-details-page max-w-[800px] mx-auto p-5">
      <StationInfoCard
        id={station._id}
        name={station.name}
        description={station.description}
        chargerType={station.chargerType}
        pricePerSession={station.pricePerSession}
        averageRating={station.averageRating}
        reviews={station.reviews}
        location={station.location}
      />

      <AvailabilityDisplay availability={station.availability} />

      <BookingForm
        stationId={station._id}
        pricePerSession={station.pricePerSession}
        availability={station.availability}
        prefill={prefill}
        onSubmit={(data) => {
          navigate("/payment", {
            state: {
              booking: {
                ...data,
                user: mongoUser.id,
                station: station._id,
                totalCost: data.numberOfSessions * station.pricePerSession,
              },
              station,
            },
          });
        }}
      />
    </div>
  );
}

export default UserStationDetails;
