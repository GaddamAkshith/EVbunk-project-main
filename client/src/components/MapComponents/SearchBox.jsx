import React, { useEffect, useState } from "react";
import StationListItem from "./StationListItem";
import { Marker, Polyline, useMap } from "react-leaflet";
import { validationMethods } from "../../helpers/validations";
import L from "leaflet";
import {
  SORT_OPTIONS,
  ORDER_OPTIONS,
  CHARGER_TYPE_OPTIONS,
} from "../../helpers/constants";
const SearchBox = ({
  chargeStations,
  isFindingNearestLoading,
  currentGeoCodedAddress,
  mapRef,
  openInGoogleMaps,
  icon,
  sortBy,
  setSortBy,
  orderBy,
  setOrderBy,
  ratingFilter,
  setRatingFilter,
  chargerTypeFilter,
  setChargerTypeFilter,
  range,
  setRange,
  resetFilters,
  handleApplyFilters,
}) => {
  const [selectedStation, setSelectedStation] = useState("");
  const [isSelectedRoute, setIsSelectedRoute] = useState(false);
  const [isDirectionSelected, setIsDirectionSelected] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setSelectedStation("");
    setIsSelectedRoute(false);
    setIsDirectionSelected(false);
  }, [currentGeoCodedAddress]);

  const handleSelection = (station) => {
    if (!isSelectedRoute) {
      setSelectedStation(station);
      setIsSelectedRoute(true);
    } else {
      if (station._id !== selectedStation._id) {
        setSelectedStation(station);
        setIsSelectedRoute(true);
      } else {
        setSelectedStation("");
        setIsSelectedRoute(false);
        setIsDirectionSelected(false);
      }
    }
  };

  const handleDirectionSelection = (station) => {
    if (!isDirectionSelected) {
      setSelectedStation(station);
      setIsSelectedRoute(true);
      setIsDirectionSelected(true);
    } else {
      setSelectedStation("");
      setIsSelectedRoute(false);
      setIsDirectionSelected(false);
    }
  };

  const handleMouseEnter = () => {
    if (mapRef.current) {
      mapRef.current.scrollWheelZoom.disable();
      mapRef.current.dragging.disable();
      mapRef.current.touchZoom.disable();
      mapRef.current.doubleClickZoom.disable();
      mapRef.current.boxZoom.disable();
      mapRef.current.keyboard.disable();
    }
  };

  const handleMouseLeave = () => {
    if (mapRef.current) {
      mapRef.current.scrollWheelZoom.enable();
      mapRef.current.dragging.enable();
      mapRef.current.touchZoom.enable();
      mapRef.current.doubleClickZoom.enable();
      mapRef.current.boxZoom.enable();
      mapRef.current.keyboard.enable();
    }
  };

  const MapZoomController = ({
    currentGeoCodedAddress,
    isSelectedRoute,
    selectedStation,
  }) => {
    const map = useMap();

    useEffect(() => {
      if (map && currentGeoCodedAddress) {
        let centerPoints = [
          +currentGeoCodedAddress.location.raw?.lat,
          +currentGeoCodedAddress.location.raw?.lon,
        ];
        if (isSelectedRoute) {
          const bounds = L.latLngBounds(centerPoints, [
            selectedStation.location.coordinates[0],
            selectedStation.location.coordinates[1],
          ]);
          const center = bounds.getCenter();
          const zoom = map.getBoundsZoom(bounds, false, [100, 100]);

          map.flyTo(center, zoom - 1, {
            animate: true,
            duration: 1.5,
          });
        } else {
          map.flyTo(centerPoints, 15, {
            animate: true,
            duration: 1.5,
          });
        }
      }
    }, [currentGeoCodedAddress]);

    return null;
  };
  return (
    <div
      className="absolute top-[70px] left-[24px] w-[350px] h-[calc(100%-94px)] bg-white p-5 overflow-y-auto shadow-lg z-[1000] rounded-lg"
      style={{
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div>
        {/* <div className="bg-white h-[64px]"></div> */}
        <div>
          {!isFindingNearestLoading ? (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Nearby Stations
                </h2>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="bg-green-800 text-white text-sm px-3 py-1 rounded hover:bg-green-900"
                >
                  {showFilters ? "Hide Filters" : "Show Filters"}
                </button>
              </div>

              {showFilters && (
                <div className="bg-gray-100 p-4 rounded-lg mb-4 text-sm space-y-4">
                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Sort By
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded px-2 py-1"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Order By
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded px-2 py-1"
                      value={orderBy}
                      onChange={(e) => setOrderBy(e.target.value)}
                    >
                      {ORDER_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Minimum Rating
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="5"
                      step="1"
                      value={ratingFilter}
                      onChange={(e) => setRatingFilter(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="text-right text-sm text-gray-700">
                      {ratingFilter} ★
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Charger Type
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded px-2 py-1"
                      value={chargerTypeFilter}
                      onChange={(e) => setChargerTypeFilter(e.target.value)}
                    >
                      {CHARGER_TYPE_OPTIONS.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Search Radius (in miles)
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="50"
                      value={range}
                      onChange={(e) => setRange(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="text-sm text-gray-600 text-right">
                      {range} mi
                    </div>
                  </div>

                  <div className="text-right">
                    <button
                      onClick={resetFilters}
                      className="mt-2 px-3 py-1 text-sm bg-gray-200 text-gray-800 rounded hover:bg-gray-300 border"
                    >
                      Reset Filters
                    </button>
                    <button
                      onClick={() => {
                          setSelectedStation('')
                          handleApplyFilters()
                        }}
                      className="mt-2 px-3 py-1 bg-green-700 text-white rounded hover:bg-green-800"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              )}

              <div className="mx-[10px]">
                {chargeStations &&
                Array.isArray(chargeStations) &&
                chargeStations.length !== 0 ? (
                  chargeStations.map((station, key) => {
                    if (isDirectionSelected) {
                      if (station._id === selectedStation._id) {
                        return (
                          <div key={key}>
                            <StationListItem
                              onClick={handleSelection}
                              station={station}
                              onDirectionsClick={handleDirectionSelection}
                              openInGoogleMaps={openInGoogleMaps}
                            />
                          </div>
                        );
                      }
                    } else {
                      return (
                        <div key={key}>
                          <StationListItem
                            onClick={handleSelection}
                            station={station}
                            onDirectionsClick={handleDirectionSelection}
                            openInGoogleMaps={openInGoogleMaps}
                          />
                        </div>
                      );
                    }
                  })
                ) : (
                  <div>No station found!</div>
                )}
              </div>
            </div>
          ) : (
            <div>Finding nearest charging points for you!</div>
          )}
        </div>
        {isDirectionSelected && (
          <div className="mb-[64px] mx-[10px] space-y-3">
            <div className="p-2 text-2xl text-green-800">Directions:</div>
            {selectedStation?.directions[0].steps.map((eachStep, index) => (
              <div
                key={index}
                className="mb-2 p-2 border-b border-gray-300 flex items-start"
              >
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-800">
                    {eachStep.instruction}
                  </div>
                  <p className="text-xs text-gray-500">
                    Distance:{" "}
                    {validationMethods.metersToMiles(eachStep.distance)} |
                    Duration: {validationMethods.secToTime(eachStep.duration)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {currentGeoCodedAddress &&
        currentGeoCodedAddress.location &&
        currentGeoCodedAddress.location.raw && (
          <MapZoomController
            currentGeoCodedAddress={currentGeoCodedAddress}
            isSelectedRoute={isSelectedRoute}
            selectedStation={selectedStation}
          />
        )}
      {isSelectedRoute && (
        <>
          <Marker
            position={[
              selectedStation.location.coordinates[0],
              selectedStation.location.coordinates[1],
            ]}
            icon={icon}
          ></Marker>
          <Polyline positions={selectedStation.route} color="blue" />
        </>
      )}
    </div>
  );
};

export default SearchBox;

// old code don't delete incase we need it
// import { OpenStreetMapProvider } from "leaflet-geosearch";
// import React, { useRef, useState } from "react";

// const SearchBox = ({ onSearch }) => {
//   const [searchAddressText, setSearchAddressText] = useState("");
//   const [suggestedAddress, setSuggestedAddress] = useState([]);
//   const provider = new OpenStreetMapProvider();

//   const getSuggetions = async (address) => {
//     if (address.length > 2) {
//       const results = await provider.search({ query: address?.trim() });
//       setSuggestedAddress(results);
//     } else {
//       setSuggestedAddress([]);
//     }
//   };

//   return (
//     <div className="absolute top-[0px] left-[0px] w-[350px] h-full bg-white p-5 overflow-y-auto shadow-md z-[1000]">
//       {/* <form
//         onSubmit={(e) => {
//           e.preventDefault();
//           onSearch(searchAddressText.trim());
//         }}
//       >
//         <div>
//           <input
//             type="text"
//             className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
//             placeholder="Enter address"
//             value={searchAddressText}
//             onChange={(e) => {
//               setSearchAddressText(e.target.value);
//               getSuggetions(e.target.value);
//             }}
//           />
//         </div>
//       </form>
//       {suggestedAddress.length > 0 && (
//         <ul className="border rounded mt-2 max-h-50 overflow-y-auto">
//           {suggestedAddress.map((sugg, index) => (
//             <li
//               key={index}
//               className="p-2 hover:bg-gray-200 cursor-pointer"
//               onClick={() => {
//                 onSearch(sugg.label.trim());
//                 setSearchAddressText(sugg.label.trim());
//                 setSuggestedAddress([]);
//               }}
//             >
//               {sugg.label}
//             </li>
//           ))}
//         </ul>
//       )} */}
//     </div>
//   );
// };
