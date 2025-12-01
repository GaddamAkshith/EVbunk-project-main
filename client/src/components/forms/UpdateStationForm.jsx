import React, { useContext, useRef, useState } from "react";
import { CHARGER_TYPE, DAYS } from "../../helpers/constants";
import axios from "axios";
import { toBase64, validationMethods } from "../../helpers/validations";
import Input from "../common/Input";
import Select from "../common/Select";

const UpdateStationForm = ({ onSuccess, station }) => {
  const [step, setStep] = useState("General");
  const [error, setError] = useState("");

  const stationCoordinates = useRef(station.location.coordinates);
  const [stationName, setStationName] = useState(station.name);
  const [stationDescription, setStationDescription] = useState(
    station.description
  );
  const [stationAddress, setStationAddress] = useState(
    station.location.address
  );
  const [stationCity, setStationCity] = useState(station.location.city);
  const [stationState, setStationState] = useState(station.location.state);
  const [stationZip, setStationZip] = useState(station.location.zip);
  const [stationChargerType, setStationChargerType] = useState(
    station.chargerType
  );
  const [stationAvailabilityFrom, setStationAvailabilityFrom] = useState(
    station.availability.from
  );
  const [stationAvailabilityTo, setStationAvailabilityTo] = useState(
    station.availability.to
  );
  const [stationAvailabilityDays, setStationAvailabilityDays] = useState(
    station.availability.days
  );
  const [stationPricePerSession, setStationPricePerSession] = useState(
    station.pricePerSession
  );

  const [stationImages, setStationImages] = useState([]);
  const [currentStationImages, setCurrentStationImages] = useState(
    station.images
  );
  const [deletedStationImages, setDeletedStationImages] = useState([]);
  const [imageProcessing, setImageProcessing] = useState(false);

  const handleImagesSelection = async (event) => {
    setImageProcessing(true);
    let selected = Array.from(event.target.files).slice(0, 3);
    const finalList = await Promise.all(selected.map((file) => toBase64(file)));
    setStationImages(finalList);
    setImageProcessing(false);
  };

  const getIdFromUrl = (url) => {
    let partsOfUrl = url.split("/");
    let l = partsOfUrl.length;
    let lastpart = partsOfUrl[l - 1].split(".")[0];
    let imageId = `${partsOfUrl[l - 3]}/${partsOfUrl[l - 2]}/${lastpart}`;
    return imageId;
  };

  const onGeneralNext = () => {
    try {
      validationMethods.isValidString(stationName, "Station name");
    } catch (error) {
      setError(error.message);
      return;
    }

    try {
      validationMethods.isValidNumber(
        stationPricePerSession,
        "Price per session"
      );
    } catch (error) {
      setError(error.message);
      return;
    }

    try {
      validationMethods.isValidString(
        stationChargerType,
        "Station charger type"
      );
    } catch (error) {
      setError(error.message);
      return;
    }

    try {
      validationMethods.isValidString(
        stationDescription,
        "Station description"
      );
    } catch (error) {
      setError(error.message);
      return;
    }

    setError("");
    setStep("Location");
  };

  const onLocationNext = async () => {
    try {
      validationMethods.isValidString(stationAddress, "Station address");
    } catch (error) {
      setError(error.message);
      return;
    }

    try {
      validationMethods.isValidString(stationCity, "Station city");
    } catch (error) {
      setError(error.message);
      return;
    }

    try {
      validationMethods.isValidString(stationState, "Station state");
    } catch (error) {
      setError(error.message);
      return;
    }

    try {
      validationMethods.isValidString(stationZip, "Station zip");
    } catch (error) {
      setError(error.message);
      return;
    }

    try {
      const currentAddress = `${stationAddress}, ${stationCity}, ${stationState}, ${stationZip}, USA.`;
      const url = `https://geocode.maps.co/search?q=${currentAddress}&api_key=${
        import.meta.env.VITE_GEO_CODING
      }`;

      const response = await axios.get(url);
      const { lat, lon } = response.data[0];
      stationCoordinates.current = [parseFloat(lat), parseFloat(lon)];
    } catch (error) {
      setError("Location not Found!");
      return;
    }

    setError("");
    setStep("Availability");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      validationMethods.isValidString(stationAvailabilityFrom, "Start time");
    } catch (error) {
      setError(error.message);
      return;
    }

    try {
      validationMethods.isValidString(stationAvailabilityTo, "End time");
    } catch (error) {
      setError(error.message);
      return;
    }

    if (stationAvailabilityDays.length === 0) {
      setError("Must select alteast one day of availability!");
      return;
    }

    setError("");

    onSuccess({
      name: stationName,
      description: stationDescription,
      location: {
        address: stationAddress,
        coordinates: stationCoordinates.current,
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
      images: station.images,
      newImages: stationImages,
      deletedImages: deletedStationImages,
    });
  };

  const handleImageDelete = (url) => {
    let filteredImg = currentStationImages.filter((iurl) => url !== iurl);
    setCurrentStationImages(filteredImg);
    let id = getIdFromUrl(url);
    setDeletedStationImages((imgs) => [...imgs, id]);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3 className="mb-3 italic text-neutral-500 font-medium">{step}</h3>
      <p
        className={`${
          !error && "invisible"
        } bg-red-200 rounded-xs p-2 text-red-700 font-semibold `}
      >
        {error ? error : "No Error"}
      </p>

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
            onChange={(event) => {
              if (event.target.value) {
                setStationPricePerSession(parseFloat(event.target.value));
              } else {
                setStationPricePerSession(0);
              }
            }}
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

          <div
            className="flex overflow-x-auto space-x-4 p-2 bg-gray-50 rounded-lg"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {currentStationImages.map((imgUrl, index) => {
              return (
                <div key={index} className="relative flex-shrink-0 w-32 h-32">
                  <img
                    className="w-full h-full object-cover rounded-md shadow"
                    src={imgUrl}
                    alt={index}
                  />
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleImageDelete(imgUrl);
                    }}
                    className="absolute top-1 right-1 bg-white rounded-full p-1 shadow hover:bg-red-100"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="red"
                    >
                      <path d="M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-4.5l-1-1zM18 7H6v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7z" />
                    </svg>
                  </button>
                </div>
              );
            })}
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

          <br></br>
          <div className="flex">
            <button
              type="button"
              disabled={imageProcessing}
              className="ml-auto focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
              onClick={() => onGeneralNext()}
            >
              Next
            </button>
          </div>
        </>
      )}

      {step === "Location" && (
        <>
          <Input
            label="Station Address"
            name="address"
            placeholder="Enter station address"
            value={stationAddress}
            onChange={(event) => {
              stationCoordinates.current = [];
              setStationAddress(event.target.value);
            }}
          />

          <Input
            label="Station City"
            name="city"
            placeholder="Enter station city"
            value={stationCity}
            onChange={(event) => {
              stationCoordinates.current = [];
              setStationCity(event.target.value);
            }}
          />

          <Input
            label="Station State"
            name="state"
            placeholder="Enter station state"
            value={stationState}
            onChange={(event) => {
              stationCoordinates.current = [];
              setStationState(event.target.value);
            }}
          />

          <Input
            label="Station Zip Code"
            name="zip"
            placeholder="Enter station zip code"
            value={stationZip}
            onChange={(event) => {
              stationCoordinates.current = [];
              setStationZip(event.target.value);
            }}
          />
          <br></br>
          <div className="flex">
            <button
              type="button"
              className="focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
              onClick={() => {
                setError("");
                setStep("General");
              }}
            >
              Previous
            </button>

            <button
              type="button"
              className="ml-auto focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
              onClick={() => onLocationNext()}
            >
              Next
            </button>
          </div>
        </>
      )}

      {step === "Availability" && (
        <>
          <Input
            type="time"
            label="Available From"
            name="from"
            // placeholder="Enter availability from"
            value={stationAvailabilityFrom}
            onChange={(event) => setStationAvailabilityFrom(event.target.value)}
          />

          <Input
            type="time"
            label="Available Until"
            name="to"
            // placeholder="Enter availability to"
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

                      if (checked) {
                        setStationAvailabilityDays((prev) => [...prev, value]);
                      } else {
                        setStationAvailabilityDays((prev) =>
                          prev.filter((d) => d !== value)
                        );
                      }
                    }}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-400"
                  />
                  <span className="ml-2 text-gray-700">{day}</span>
                </label>
              ))}
            </div>
          </div>
          <br></br>
          <div className="flex">
            <button
              type="button"
              className="focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5"
              onClick={() => {
                setError("");
                setStep("Location");
              }}
            >
              Previous
            </button>

            <button
              type="submit"
              className="ml-auto focus:outline-none text-white bg-blue-500 hover:bg-blue-600 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2"
            >
              Submit
            </button>
          </div>
        </>
      )}
    </form>
  );
};

export default UpdateStationForm;
