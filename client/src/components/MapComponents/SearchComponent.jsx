import { GeoSearchControl, OpenStreetMapProvider } from "leaflet-geosearch";
import { useMap } from "react-leaflet";
import "leaflet-geosearch/assets/css/leaflet.css";
import { useEffect } from "react";

const SearchComponent = ({ setCurrentGeoCodedAddress }) => {
  const provider = new OpenStreetMapProvider();

  const searchControl = new GeoSearchControl({
    provider: provider,
    showMarker: false,
    showPopup: false,
    searchLabel: "Enter your location...",
    updateMap: false,
    position: "topleft",
    style: "bar",
  });

  const map = useMap();
  map.on("geosearch/showlocation", (e) => {
    setCurrentGeoCodedAddress(e);
  });
  useEffect(() => {
    map.addControl(searchControl);
    return () => map.removeControl(searchControl);
  }, []);

  return null;
};

export default SearchComponent;
