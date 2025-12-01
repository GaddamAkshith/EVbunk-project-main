import React, { useContext, useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  ZoomControl,
} from "react-leaflet";
import SearchComponent from "./SearchComponent";
import SearchBox from "./SearchBox";
import "./mapsCustom.css";
import { AuthContext } from "../../contexts/AuthContext";
import { usersDataFunctions } from "../../data";
import { firebaseDataFunctions } from "../../data";
import L from "leaflet";
import { DEFAULT_FILTERS } from "../../helpers/constants";

const sationIcon = new L.Icon({
  iconUrl: "/stationMapIcon.png",
  iconSize: [48, 48],
  iconAnchor: [24, 48],
  popupAnchor: [0, -48],
});
const evCarIcon = new L.Icon({
  iconUrl: "/evCarMarker.png",
  iconSize: [48, 48],
  iconAnchor: [24, 48],
  popupAnchor: [0, -48],
});

const MainMap = () => {
  const { loading } = useContext(AuthContext);
  const [chargeStations, setChargeStations] = useState([]);
  const [currentGeoCodedAddress, setCurrentGeoCodedAddress] = useState();
  const [isFindingNearestLoading, setIsFindingNearestLoading] = useState(true);

  const [sortBy, setSortBy] = useState(DEFAULT_FILTERS.sortBy);
  const [orderBy, setOrderBy] = useState(DEFAULT_FILTERS.orderBy);
  const [ratingFilter, setRatingFilter] = useState(
    DEFAULT_FILTERS.ratingFilter
  );
  const [chargerTypeFilter, setChargerTypeFilter] = useState(
    DEFAULT_FILTERS.chargerTypeFilter
  );
  const [range, setRange] = useState(DEFAULT_FILTERS.range);

  const resetFilters = () => {
    setSortBy(DEFAULT_FILTERS.sortBy);
    setOrderBy(DEFAULT_FILTERS.orderBy);
    setRatingFilter(DEFAULT_FILTERS.ratingFilter);
    setChargerTypeFilter(DEFAULT_FILTERS.chargerTypeFilter);
    setRange(DEFAULT_FILTERS.range);
  };

  const handleApplyFilters = () => {
    findNearestStations();
  };

  const mapRef = useRef();

  const openInGoogleMaps = (station) => {
    let destLat = station.location.coordinates[0];
    let destLng = station.location.coordinates[1];

    let sourceLat = currentGeoCodedAddress.location.raw?.lat;
    let sourceLng = currentGeoCodedAddress.location.raw?.lon;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${sourceLat},${sourceLng}&destination=${destLat},${destLng}&travelmode=driving`;
    window.open(url, "_blank");
  };

  // const [isErrorInGeoCoding, setIsErrorInGeoCoding] = useState(false);

  // const handleLocationSearch = async (currentAddress) => {
  //   try {
  //     const url = `https://geocode.maps.co/search?q=${currentAddress}&api_key=${
  //       import.meta.env.VITE_GEO_CODING
  //     }`;
  //     const response = await axios.get(url);
  //     setIsErrorInGeoCoding(false);
  //     console.log("====================================");
  //     console.log(response.data);
  //     console.log("====================================");
  //     setCurrentGeoCodedAddress(response.data);
  //   } catch (error) {
  //     console.error("GET request error:", error);
  //     setIsErrorInGeoCoding(true);
  //   }
  // };

  // ref: http://stackoverflow.com/questions/65322670/change-center-position-of-react-leaflet-map
  const RecenterAutomatically = ({ lat, lng }) => {
    const map = useMap();
    useEffect(() => {
      map.setView([lat, lng]);
    }, [lat, lng]);
    return null;
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          // console.log(position);
          setCurrentGeoCodedAddress({
            location: { raw: { lat: latitude, lon: longitude } },
          });
        },
        (error) => {
          console.log(error);
        }
      );
    } else {
      console.log("Geolocation not supported");
    }
    // handleLocationSearch(currentAddress);
  }, []);

  const findNearestStations = async () => {
    setIsFindingNearestLoading(true);
    if (
      !loading &&
      currentGeoCodedAddress &&
      currentGeoCodedAddress.location &&
      currentGeoCodedAddress.location.raw
    ) {
      try {
        const lat = currentGeoCodedAddress.location.raw.lat;
        const lon = currentGeoCodedAddress.location.raw.lon;
        if (!lat || !lon) {
          console.error("❌ Missing coordinates");
          return;
        }
        const idToken = await firebaseDataFunctions.getFirebaseIdToken();
        const data = await usersDataFunctions.findNearestStations(
          idToken,
          {
            lat,
            lon,
            sortBy,
            orderBy,
            rating: ratingFilter,
            chargerType: chargerTypeFilter,
            range,
          }
        );
        setChargeStations(data);
        // console.log(data);
      } catch (error) {
        console.log("Fetch nearest error error: ", error);
      } finally {
        setIsFindingNearestLoading(false);
      }
    } else {
      console.log("user Data is loading");
    }
  };

  useEffect(() => {
    if (currentGeoCodedAddress) {
      findNearestStations();
    }
  }, [currentGeoCodedAddress]);

  // const searchCuurentLocation = async (address) => {
  //   const provider = new OpenStreetMapProvider();
  //   const results = await provider.search({ query: address });
  //   if (results && results.length > 0) {
  //     const { x, y } = results[0];

  //     setCurrentGeoCodedAddress({
  //       location: { raw: { lat: y, lon: x } },
  //     });

  //     // const map = mapRef.current;
  //     // if (map) {
  //     //   map.setView([y, x], 13);
  //     // }
  //   }
  // };

  return (
    <div className="flex flex-1 h-[90vh]">
      {/* <form
        onSubmit={(e) => {
          e.preventDefault();
          handleLocationSearch(currentAddress);
        }}
      >
        <input
          type="text"
          value={currentAddress}
          onChange={(e) => setCurrentAddress(e.target.value)}
          placeholder="Enter address..."
          className="border p-2 w-full rounded mb-4"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Submit
        </button>
      </form> */}

      <div className="w-full">
        <MapContainer
          ref={mapRef}
          center={
            currentGeoCodedAddress &&
            currentGeoCodedAddress.location &&
            currentGeoCodedAddress.location.raw
              ? [
                  currentGeoCodedAddress.location.raw?.lat,
                  currentGeoCodedAddress.location.raw?.lon,
                ]
              : [40.745255, -74.034775]
          }
          zoom={15}
          className="h-full w-full"
          zoomControl={false}
        >
          <ZoomControl position="topright" />

          <SearchBox
            mapRef={mapRef}
            chargeStations={chargeStations}
            isFindingNearestLoading={isFindingNearestLoading}
            currentGeoCodedAddress={currentGeoCodedAddress}
            icon={sationIcon}
            openInGoogleMaps={openInGoogleMaps}
            sortBy={sortBy}
            setSortBy={setSortBy}
            orderBy={orderBy}
            setOrderBy={setOrderBy}
            ratingFilter={ratingFilter}
            setRatingFilter={setRatingFilter}
            chargerTypeFilter={chargerTypeFilter}
            setChargerTypeFilter={setChargerTypeFilter}
            range={range}
            setRange={setRange}
            resetFilters={resetFilters}
            handleApplyFilters={handleApplyFilters}
          />
          {isFindingNearestLoading ? (
            <div></div>
          ) : (
            <SearchComponent
              setCurrentGeoCodedAddress={setCurrentGeoCodedAddress}
            />
          )}

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {currentGeoCodedAddress &&
            currentGeoCodedAddress.location &&
            currentGeoCodedAddress.location.raw && (
              <Marker
                icon={evCarIcon}
                position={[
                  currentGeoCodedAddress.location.raw?.lat,
                  currentGeoCodedAddress.location.raw?.lon,
                ]}
              >
                {currentGeoCodedAddress.location.raw?.display_name && (
                  <Popup>
                    {currentGeoCodedAddress.location.raw?.display_name}
                  </Popup>
                )}
              </Marker>
            )}
          {/* {currentGeoCodedAddress && currentGeoCodedAddress.length !== 0 ? (
          <RecenterAutomatically
            lat={currentGeoCodedAddress[0].lat}
            lng={currentGeoCodedAddress[0].lon}
          />
        ) : (
          <RecenterAutomatically lat={40.745255} lng={-74.034775} />
        )} */}
          {/* brlow is map center without animation */}
          {/* {currentGeoCodedAddress &&
            currentGeoCodedAddress.location &&
            currentGeoCodedAddress.location.raw && (
              <RecenterAutomatically
                lat={currentGeoCodedAddress.location.raw?.lat}
                lng={currentGeoCodedAddress.location.raw?.lon}
              />
            )} */}
        </MapContainer>
      </div>
    </div>
  );
};

export default MainMap;
