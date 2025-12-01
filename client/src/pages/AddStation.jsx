import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { firebaseDataFunctions, providerDataFunctions } from "../data";
import AddStationForm from "../components/forms/AddStationForm";

const AddStation = () => {
  const navigate = useNavigate();
  const { firebaseUser, mongoUser, loading } = useContext(AuthContext);

  const handleAddStation = async (station) => {
    station.owner = mongoUser.id;
    const token = await firebaseDataFunctions.getFirebaseIdToken();

    try {
      await providerDataFunctions.createStationForProvider(token, station);
    } catch (error) {
      throw Error("Add station failed");
    }

    navigate("/");
  };

  return (
    <div className="self-center p-5 my-5 shadow-xl rounded-xs w-md">
      <h2 className="text-lg font-semibold mb-3">Add Station</h2>
      <hr className="border border-gray-300 mb-3" />
      <AddStationForm onSuccess={handleAddStation} />
    </div>
  );
};

export default AddStation;
