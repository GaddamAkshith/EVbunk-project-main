// import React, { useRef, useState } from "react";
// import { CHARGER_TYPE, DAYS } from "../../helpers/constants";
// import axios from "axios";
// import { toBase64, validationMethods } from "../../helpers/validations";
// import Input from "../common/Input";
// import Select from "../common/Select";

// const AddStationForm = ({ onSuccess }) => {
//   const [step, setStep] = useState("General");
//   const [verifying, setVerifying] = useState(false);
//   const [error, setError] = useState("");

//   const stationCoordinates = useRef([]);
//   const [stationName, setStationName] = useState("");
//   const [stationDescription, setStationDescription] = useState("");
//   const [stationAddress, setStationAddress] = useState("");
//   const [stationCity, setStationCity] = useState("");
//   const [stationState, setStationState] = useState("");
//   const [stationZip, setStationZip] = useState("");
//   const [stationChargerType, setStationChargerType] = useState("");
//   const [stationAvailabilityFrom, setStationAvailabilityFrom] = useState("");
//   const [stationAvailabilityTo, setStationAvailabilityTo] = useState("");
//   const [stationAvailabilityDays, setStationAvailabilityDays] = useState([]);
//   const [stationPricePerSession, setStationPricePerSession] = useState(0);

//   const [stationImages, setStationImages] = useState([]);
//   const [imageProcessing, setImageProcessing] = useState(false);

//   // Convert and set up to 3 selected images to Base64
//   const handleImagesSelection = async (event) => {
//     setImageProcessing(true);
//     let selected = Array.from(event.target.files).slice(0, 3);
//     const finalList = await Promise.all(selected.map((file) => toBase64(file)));
//     setStationImages(finalList);
//     setImageProcessing(false);
//   };

//   // Step 1 → General info validation
//   const onGeneralNext = () => {
//     try {
//       validationMethods.isValidString(stationName, "Station name");
//       validationMethods.isValidNumber(stationPricePerSession, "Price per session");
//       validationMethods.isValidString(stationChargerType, "Station charger type");
//       validationMethods.isValidString(stationDescription, "Station description");
//     } catch (error) {
//       setError(error.message);
//       return;
//     }

//     setError("");
//     setStep("Location");
//   };

//   // ✅ Step 2 → Location validation and geocoding (Fixed version)
//   const onLocationNext = async () => {
//     try {
//       validationMethods.isValidString(stationAddress, "Station address");
//       validationMethods.isValidString(stationCity, "Station city");
//       validationMethods.isValidString(stationState, "Station state");
//       validationMethods.isValidString(stationZip, "Station zip");
//     } catch (error) {
//       setError(error.message);
//       return;
//     }

//     try {
//       setError("");
//       setVerifying(true);

//       const currentAddress = `${stationAddress}, ${stationCity}, ${stationState}, ${stationZip}, USA`;
//       const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
//         currentAddress
//       )}&key=${import.meta.env.VITE_GEO_CODING}`;

//       const response = await axios.get(url);
//       const data = response.data;

//       // ✅ Robust check for valid response
//       if (data.status !== "OK" || !data.results?.length) {
//         setError("Location not found! Please check the address.");
//         return;
//       }

//       // ✅ Extract correct latitude and longitude
//       const { lat, lng } = data.results[0].geometry.location;
//       stationCoordinates.current = [lat, lng];
//       console.log("📍 Coordinates:", lat, lng);

//       setStep("Availability");
//     } catch (error) {
//       console.error("Geocoding failed:", error.response?.data || error.message);
//       setError("Error verifying location. Please check your API key or billing status.");
//     } finally {
//       setVerifying(false);
//     }
//   };

//   // Step 3 → Submit form
//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     try {
//       validationMethods.isValidString(stationAvailabilityFrom, "Start time");
//       validationMethods.isValidString(stationAvailabilityTo, "End time");
//       if (stationAvailabilityDays.length === 0)
//         throw new Error("Must select at least one day of availability!");
//     } catch (error) {
//       setError(error.message);
//       return;
//     }

//     setError("");

//     onSuccess({
//       name: stationName,
//       description: stationDescription,
//       location: {
//         address: stationAddress,
//         coordinates: stationCoordinates.current,
//         city: stationCity,
//         state: stationState,
//         zip: stationZip,
//       },
//       chargerType: stationChargerType,
//       availability: {
//         from: stationAvailabilityFrom,
//         to: stationAvailabilityTo,
//         days: stationAvailabilityDays,
//       },
//       pricePerSession: stationPricePerSession,
//       images: stationImages,
//     });
//   };

//   return (
//     <form onSubmit={handleSubmit}>
//       <h3 className="mb-3 italic text-neutral-500 font-medium">{step}</h3>
//       <p
//         className={`${
//           !error && !verifying && "invisible"
//         } ${error ? "text-red-700 bg-red-200" : "text-blue-700 bg-blue-200"} rounded-xs p-2 font-semibold`}
//       >
//         {error ? error : "Verifying..."}
//       </p>

//       {/* ---------- STEP 1: GENERAL ---------- */}
//       {step === "General" && (
//         <>
//           <Input
//             label="Station Name"
//             name="stationName"
//             placeholder="Enter station name"
//             value={stationName}
//             onChange={(event) => setStationName(event.target.value)}
//           />

//           <Input
//             type="number"
//             min={0}
//             label="Price Per Session"
//             name="stationPrice"
//             placeholder="Enter session price"
//             value={stationPricePerSession === 0 ? "" : stationPricePerSession}
//             onChange={(event) =>
//               setStationPricePerSession(parseFloat(event.target.value) || 0)
//             }
//           />

//           <Select
//             label="Charger Type"
//             name="role"
//             value={stationChargerType}
//             onChange={(event) => setStationChargerType(event.target.value)}
//             options={[
//               { value: "", label: "Select charger type" },
//               { value: "Level 1", label: "Level 1" },
//               { value: "Level 2", label: "Level 2" },
//               { value: "DC Fast", label: "DC Fast" },
//             ]}
//           />

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Station Description
//             </label>
//             <textarea
//               name="description"
//               rows="4"
//               className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
//               placeholder="Enter station description"
//               value={stationDescription}
//               onChange={(event) => setStationDescription(event.target.value)}
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Station Photos
//             </label>
//             <input
//               name="images"
//               className="w-full border border-gray-300 bg-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
//               type="file"
//               accept="image/png, image/jpeg"
//               multiple
//               onChange={handleImagesSelection}
//             />
//           </div>

//           <br />
//           <div className="flex">
//             <button
//               type="button"
//               disabled={imageProcessing}
//               className="ml-auto focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
//               onClick={onGeneralNext}
//             >
//               Next
//             </button>
//           </div>
//         </>
//       )}

//       {/* ---------- STEP 2: LOCATION ---------- */}
//       {step === "Location" && (
//         <>
//           <Input
//             label="Station Address"
//             name="address"
//             placeholder="Enter station address"
//             value={stationAddress}
//             onChange={(event) => setStationAddress(event.target.value)}
//           />
//           <Input
//             label="Station City"
//             name="city"
//             placeholder="Enter station city"
//             value={stationCity}
//             onChange={(event) => setStationCity(event.target.value)}
//           />
//           <Input
//             label="Station State"
//             name="state"
//             placeholder="Enter station state"
//             value={stationState}
//             onChange={(event) => setStationState(event.target.value)}
//           />
//           <Input
//             label="Station Zip Code"
//             name="zip"
//             placeholder="Enter station zip code"
//             value={stationZip}
//             onChange={(event) => setStationZip(event.target.value)}
//           />

//           <br />
//           <div className="flex">
//             <button
//               type="button"
//               className="focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
//               onClick={() => setStep("General")}
//             >
//               Previous
//             </button>

//             <button
//               type="button"
//               className="ml-auto focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
//               onClick={onLocationNext}
//             >
//               Next
//             </button>
//           </div>
//         </>
//       )}

//       {/* ---------- STEP 3: AVAILABILITY ---------- */}
//       {step === "Availability" && (
//         <>
//           <Input
//             type="time"
//             label="Available From"
//             name="from"
//             value={stationAvailabilityFrom}
//             onChange={(event) => setStationAvailabilityFrom(event.target.value)}
//           />

//           <Input
//             type="time"
//             label="Available Until"
//             name="to"
//             value={stationAvailabilityTo}
//             onChange={(event) => setStationAvailabilityTo(event.target.value)}
//           />

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Days Available
//             </label>
//             <div className="flex flex-col gap-2">
//               {DAYS.map((day, key) => (
//                 <label key={key} className="inline-flex items-center">
//                   <input
//                     type="checkbox"
//                     value={day}
//                     checked={stationAvailabilityDays.includes(day)}
//                     onChange={(e) => {
//                       const { value, checked } = e.target;
//                       setStationAvailabilityDays((prev) =>
//                         checked
//                           ? [...prev, value]
//                           : prev.filter((d) => d !== value)
//                       );
//                     }}
//                     className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-400"
//                   />
//                   <span className="ml-2 text-gray-700">{day}</span>
//                 </label>
//               ))}
//             </div>
//           </div>

//           <br />
//           <div className="flex">
//             <button
//               type="button"
//               className="focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
//               onClick={() => setStep("Location")}
//             >
//               Previous
//             </button>

//             <button
//               type="submit"
//               className="ml-auto focus:outline-none text-white bg-blue-500 hover:bg-blue-600 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2"
//             >
//               Submit
//             </button>
//           </div>
//         </>
//       )}
//     </form>
//   );
// };

// export default AddStationForm;




// //////////////////////////////////////////////////////////////////////////////////////////////////



import React, { useRef, useState } from "react";
import { CHARGER_TYPE, DAYS } from "../../helpers/constants";
import axios from "axios";
import { toBase64, validationMethods } from "../../helpers/validations";
import Input from "../common/Input";
import Select from "../common/Select";

const AddStationForm = ({ onSuccess }) => {
  const [step, setStep] = useState("General");
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  const stationCoordinates = useRef([]);
  const [stationName, setStationName] = useState("");
  const [stationDescription, setStationDescription] = useState("");
  const [stationAddress, setStationAddress] = useState("");
  const [stationCity, setStationCity] = useState("");
  const [stationState, setStationState] = useState("");
  const [stationZip, setStationZip] = useState("");
  const [stationChargerType, setStationChargerType] = useState("");
  const [stationAvailabilityFrom, setStationAvailabilityFrom] = useState("");
  const [stationAvailabilityTo, setStationAvailabilityTo] = useState("");
  const [stationAvailabilityDays, setStationAvailabilityDays] = useState([]);
  const [stationPricePerSession, setStationPricePerSession] = useState(0);
  const [stationImages, setStationImages] = useState([]);
  const [imageProcessing, setImageProcessing] = useState(false);

  // Convert and set up to 3 selected images to Base64
  const handleImagesSelection = async (event) => {
    setImageProcessing(true);
    let selected = Array.from(event.target.files).slice(0, 3);
    const finalList = await Promise.all(selected.map((file) => toBase64(file)));
    setStationImages(finalList);
    setImageProcessing(false);
  };

  // Step 1 → General info validation
  const onGeneralNext = () => {
    try {
      validationMethods.isValidString(stationName, "Station name");
      validationMethods.isValidNumber(stationPricePerSession, "Price per session");
      validationMethods.isValidString(stationChargerType, "Station charger type");
      validationMethods.isValidString(stationDescription, "Station description");
    } catch (error) {
      setError(error.message);
      return;
    }

    setError("");
    setStep("Location");
  };

  // ✅ Step 2 → Free Geocoding API (no billing required)
  // ✅ Step 2 → Location validation and free Maps.co geocoding
const onLocationNext = async () => {
  try {
    validationMethods.isValidString(stationAddress, "Station address");
    validationMethods.isValidString(stationCity, "Station city");
    validationMethods.isValidString(stationState, "Station state");
    validationMethods.isValidString(stationZip, "Station zip");
  } catch (error) {
    setError(error.message);
    return;
  }

  try {
    setError("");
    setVerifying(true);

    const currentAddress = `${stationAddress}, ${stationCity}, ${stationState}, ${stationZip}, India`;
    const url = `http://localhost:3000/geocode/search?address=${encodeURIComponent(currentAddress)}`;
    const response = await axios.get(url);

    if (!response.data || response.data.length === 0) {
      setError("Location not found! Please try a simpler address.");
      setVerifying(false);
      return;
    }
    const data = response.data;

    if (data.length > 0) {
      const { lat, lon } = data[0];
      stationCoordinates.current = [parseFloat(lat), parseFloat(lon)];
      console.log("📍 Coordinates:", lat, lon);
      setStep("Availability");
    } else {
      setError("Location not found! Please try a simpler address.");
    }
  } catch (error) {
    console.error("Geocoding failed:", error);
    setError("Error verifying location. Please try again later.");
  } finally {
    setVerifying(false);
  }
};

  // Step 3 → Submit form
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      validationMethods.isValidString(stationAvailabilityFrom, "Start time");
      validationMethods.isValidString(stationAvailabilityTo, "End time");
      if (stationAvailabilityDays.length === 0)
        throw new Error("Must select at least one day of availability!");
    } catch (error) {
      setError(error.message);
      return;
    }

    setError("");

    onSuccess({
      name: stationName,
      description: stationDescription,
      location: {
        address: stationAddress,
        coordinates: [stationCoordinates.current[1], stationCoordinates.current[0]], // ✅ swap order to [longitude, latitude]
        city: stationCity,
        state: stationState,
        zip: stationZip,
      },
      chargerType: stationChargerType,
      availability: {
        from: stationAvailabilityFrom,
        to: stationAvailabilityTo,
        days: stationAvailabilityDays,
      },
      pricePerSession: stationPricePerSession,
      images: stationImages,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3 className="mb-3 italic text-neutral-500 font-medium">{step}</h3>
      <p
        className={`${
          !error && !verifying && "invisible"
        } ${error ? "text-red-700 bg-red-200" : "text-blue-700 bg-blue-200"} rounded-xs p-2 font-semibold`}
      >
        {error ? error : "Verifying..."}
      </p>

      {/* ---------- STEP 1: GENERAL ---------- */}
      {step === "General" && (
        <>
          <Input
            label="Station Name"
            name="stationName"
            placeholder="Enter station name"
            value={stationName}
            onChange={(event) => setStationName(event.target.value)}
          />

          <Input
            type="number"
            min={0}
            label="Price Per Session"
            name="stationPrice"
            placeholder="Enter session price"
            value={stationPricePerSession === 0 ? "" : stationPricePerSession}
            onChange={(event) =>
              setStationPricePerSession(parseFloat(event.target.value) || 0)
            }
          />

          <Select
            label="Charger Type"
            name="role"
            value={stationChargerType}
            onChange={(event) => setStationChargerType(event.target.value)}
            options={[
              { value: "", label: "Select charger type" },
              { value: "Level 1", label: "Level 1" },
              { value: "Level 2", label: "Level 2" },
              { value: "DC Fast", label: "DC Fast" },
            ]}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Station Description
            </label>
            <textarea
              name="description"
              rows="4"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Enter station description"
              value={stationDescription}
              onChange={(event) => setStationDescription(event.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Station Photos
            </label>
            <input
              name="images"
              className="w-full border border-gray-300 bg-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              type="file"
              accept="image/png, image/jpeg"
              multiple
              onChange={handleImagesSelection}
            />
          </div>

          <br />
          <div className="flex">
            <button
              type="button"
              disabled={imageProcessing}
              className="ml-auto focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
              onClick={onGeneralNext}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* ---------- STEP 2: LOCATION ---------- */}
      {step === "Location" && (
        <>
          <Input
            label="Station Address"
            name="address"
            placeholder="Enter station address"
            value={stationAddress}
            onChange={(event) => setStationAddress(event.target.value)}
          />
          <Input
            label="Station City"
            name="city"
            placeholder="Enter station city"
            value={stationCity}
            onChange={(event) => setStationCity(event.target.value)}
          />
          <Input
            label="Station State"
            name="state"
            placeholder="Enter station state"
            value={stationState}
            onChange={(event) => setStationState(event.target.value)}
          />
          <Input
            label="Station Zip Code"
            name="zip"
            placeholder="Enter station zip code"
            value={stationZip}
            onChange={(event) => setStationZip(event.target.value)}
          />

          <br />
          <div className="flex">
            <button
              type="button"
              className="focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
              onClick={() => setStep("General")}
            >
              Previous
            </button>

            <button
              type="button"
              className="ml-auto focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
              onClick={onLocationNext}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* ---------- STEP 3: AVAILABILITY ---------- */}
      {step === "Availability" && (
        <>
          <Input
            type="time"
            label="Available From"
            name="from"
            value={stationAvailabilityFrom}
            onChange={(event) => setStationAvailabilityFrom(event.target.value)}
          />

          <Input
            type="time"
            label="Available Until"
            name="to"
            value={stationAvailabilityTo}
            onChange={(event) => setStationAvailabilityTo(event.target.value)}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Days Available
            </label>
            <div className="flex flex-col gap-2">
              {DAYS.map((day, key) => (
                <label key={key} className="inline-flex items-center">
                  <input
                    type="checkbox"
                    value={day}
                    checked={stationAvailabilityDays.includes(day)}
                    onChange={(e) => {
                      const { value, checked } = e.target;
                      setStationAvailabilityDays((prev) =>
                        checked
                          ? [...prev, value]
                          : prev.filter((d) => d !== value)
                      );
                    }}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-400"
                  />
                  <span className="ml-2 text-gray-700">{day}</span>
                </label>
              ))}
            </div>
          </div>

          <br />
          <div className="flex">
            <button
              type="button"
              className="focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
              onClick={() => setStep("Location")}
            >
              Previous
            </button>

            <button
              type="submit"
              className="ml-auto focus:outline-none text-white bg-blue-500 hover:bg-blue-600 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2"
            >
              Submit
            </button>
          </div>
        </>
      )}
    </form>
  );
};

export default AddStationForm;
