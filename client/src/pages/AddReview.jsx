import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import AddReviewForm from "../components/forms/AddReviewForm";
import { usersDataFunctions } from "../data";

const AddReview = () => {
  const { stationId } = useParams();
  const [station, setStation] = useState(null);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const { firebaseUser, mongoUser, loading } = useContext(AuthContext);

  useEffect(() => {
    const fetchStation = async () => {
      const data = await usersDataFunctions.getStation(firebaseUser.accessToken, stationId);
      setStation(data);
    };

    fetchStation();
  }, []);

  const handleAddReview = async (review) => {
    review.user = mongoUser.id;

    try {
      await usersDataFunctions.createReview(firebaseUser.accessToken, station._id, review);
      navigate("/stations/" + stationId);
    } catch (error) {
      setError("You cannot make multiple reviews!");
    }
  };

  return (
    <div className="self-center p-5 my-5 shadow-xl rounded-xs w-md">
      <h2 className="text-lg font-semibold mb-3">Add Review for {station ? station.name : 'Station'} </h2>
      <hr className="border border-gray-300 mb-3" />
      <AddReviewForm onSuccess={handleAddReview} />
      {error && <p className={'bg-red-200 rounded-xs p-2 text-red-700 font-semibold'}>{error}</p>}
    </div>
  );
};

export default AddReview;
