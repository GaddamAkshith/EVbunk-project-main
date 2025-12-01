import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { firebaseDataFunctions, providerDataFunctions } from "../data";
import UpdateStationForm from "../components/forms/UpdateStationForm";
import { getStationById } from "../data/provider";

const UpdateStation = () => {
  const { stationId } = useParams();
  const [station, setStation] = useState(null);

  const navigate = useNavigate();
  const { firebaseUser, mongoUser, loading, idToken } = useContext(AuthContext);

  useEffect(() => {
    const fetchStation = async () => {
      try {
        const res = await getStationById(idToken, stationId);
        // console.log(res);

        setStation(res);
      } catch (err) {
        console.error("Failed to load station:", err);
      }
    };

    fetchStation();
  }, [stationId, idToken]);

  if (!station || !idToken) return <p>Loading station details...</p>;

  const handleUpdateStation = async (station) => {
    station.owner = mongoUser.id;
    const token = await firebaseDataFunctions.getFirebaseIdToken();
    try {
      await providerDataFunctions.updateStationForProvider(
        token,
        station,
        stationId
      );
    } catch (error) {
      console.log(error);
      if (error?.response?.data?.message) {
        alert(error?.response?.data?.message);
      } else {
        alert("Some error occured");
      }

      throw Error("Update station failed");
    }
    navigate("/");
  };

  return (
    <div className="self-center p-5 my-5 shadow-xl rounded-xs w-md">
      <h2 className="text-lg font-semibold mb-3">Update Station</h2>
      <hr className="border border-gray-300 mb-3" />
      <UpdateStationForm onSuccess={handleUpdateStation} station={station} />
    </div>
  );
};

export default UpdateStation;
