import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import ProviderStationBookingCalendar from "../components/StationDetails/ProviderStationBookingCalendar.jsx";
import { firebaseDataFunctions, providerDataFunctions } from "../data";

const env = import.meta.env;

function Reviews() {
  const { stationId } = useParams();
  const { idToken, mongoUser } = useContext(AuthContext);
  const [reviews, setReviews] = useState([]);
  const [name, setName] = useState("");

  useEffect(() => {
    const fetchStation = async () => {
      try {
        const res = await fetch(
          `${env.VITE_SERVER_API}/stations/${stationId}/reviews`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          }
        );
        const data = await res.json();
        // console.log(data)

        setName(data.station.name);
        setReviews(data.reviews);
      } catch (err) {
        console.error("Failed to load reviews:", err);
      }
    };

    fetchStation();
  }, [stationId, idToken]);

  return (
    <div className="self-center p-5 my-5 shadow-xl rounded-xs w-2xl">
      <h2 className="text-lg font-semibold mb-3">
        Reviews for {name ? name : "Station"}
      </h2>
      <hr className="border border-gray-300 mb-3" />
      {reviews.length === 0 ? (
        <p>No Reviews Yet!</p>
      ) : (
        <ul className="max-full divide-y divide-gray-300">
          {reviews.map((review) => (
            <li
              className="pb-3 hover:bg-gray-300 transition-all duration-150 ease-in-out rounded-xs p-2"
              key={review._id}
            >
              <div className="flex items-center space-x-4 rtl:space-x-reverse mb-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate mb-1">
                    {review.user.firstName} {review.user.lastName}
                  </p>
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((i) => {
                      return (
                        <svg
                          key={i}
                          className={`w-4 h-4 ${
                            i <= review.rating
                              ? "fill-yellow-300"
                              : "fill-gray-400"
                          }`}
                          viewBox="0 0 20 20"
                        >
                          <path d="M10 15l-5.878 3.09L5.317 12.1 1 7.91l6.09-.896L10 2l2.91 5.014L19 7.91l-4.317 4.19 1.195 5.99z" />
                        </svg>
                      );
                    })}
                  </div>
                </div>
                <p>{new Date(review.createdAt).toLocaleDateString()}</p>
              </div>
              <p>{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Reviews;
