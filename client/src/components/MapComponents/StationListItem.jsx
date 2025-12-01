import React from "react";
import { useNavigate } from "react-router-dom";
import { validationMethods } from "../../helpers/validations";

const StationListItem = ({
  station,
  onClick,
  onDirectionsClick,
  openInGoogleMaps,
}) => {
  const navigate = useNavigate();
  // console.log(station);

  return (
    <div className="my-2">
      <div className="rounded-lg shadow-lg border border-gray-200 bg-white overflow-hidden">
        <div className="hover:bg-gray-100 p-2" onClick={() => onClick(station)}>
          <div
            className="flex overflow-x-auto space-x-2"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {station &&
              station?.images &&
              Array.isArray(station?.images) &&
              station.images.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`${station?.name}_${index}`}
                  className="w-full h-32 object-cover rounded-lg flex-shrink-0 mb-2"
                />
              ))}
          </div>
          <div className="">
            <div className="flex justify-between">
              <h2 className="text-lg font-semibold text-green-800 truncate">
                {station?.name}
              </h2>
              <div className="flex">
                <p className="text-sx rounded-md py-1 px-2 border border-green-200 bg-green-100 text-green-800">
                  {station?.chargerType}
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500 line-clamp-2">
              {station?.description}
            </p>
            <div className="text-xs text-gray-400 mt-1">
              <p>
                {station?.location?.address}, {station?.location?.city},{" "}
                {station?.location?.state}, {station?.location?.zip}
              </p>
              <div className="flex">
                <div className="pr-2">{`${station.distance} mi`}</div>
                <div>
                  {validationMethods.secToTime(station?.directions[0].duration)}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center mt-3">
            <p className="text-green-500 font-bold text-base">
              ₹{station?.pricePerSession}
            </p>
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => {
                let reviewCount = station?.reviews?.length;
                let averageRating = 0;

                if (reviewCount > 0) {
                  averageRating =
                    station?.reviews?.reduce(
                      (acc, cur) => cur.rating + acc,
                      0
                    ) / reviewCount;
                }

                averageRating = averageRating.toFixed(1);

                return (
                  <svg
                    key={i}
                    className={`w-4 h-4 ${
                      averageRating >= i + 1
                        ? "fill-yellow-400"
                        : "fill-gray-400"
                    }`}
                    viewBox="0 0 20 20"
                  >
                    <path d="M10 15l-5.878 3.09L5.317 12.1 1 7.91l6.09-.896L10 2l2.91 5.014L19 7.91l-4.317 4.19 1.195 5.99z" />
                  </svg>
                );
              })}
              <span className="text-xs text-gray-600 ml-1">
                ({station?.reviews?.length})
              </span>
            </div>
          </div>
        </div>
        <div className="p-2 pt-0 flex items-center justify-between">
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <button
              className="bg-green-800 text-white py-1 px-2 rounded-md hover:bg-green-900"
              onClick={() => navigate(`/stations/${station._id}`)}
            >
              Book now
            </button>
            <button
              className="border border-green-800 text-green-800 py-1 px-2 rounded-md hover:bg-green-100"
              onClick={() => onDirectionsClick(station)}
            >
              Directions
            </button>
          </div>
          <button className="mt-2" onClick={() => openInGoogleMaps(station)}>
            <img src="/gmaps.png" alt={`gmaps`} className="w-7 h-7" />
          </button>
        </div>
      </div>
      {/* <hr className="border-t border-gray-300 my-1" /> */}
      {/* <div className="hover:bg-gray-100 p-2 rounded-lg flex justify-between items-center">
        <div onClick={() => onClick(station)}>
          <div>
            <div>{station.name}</div>
            <div>Distance: {station.distance}</div>
            <div>Duration: {station.duration}</div>
          </div>
        </div>
        <div
          onClick={() => onDirectionsClick(station)}
          className="hover:bg-amber-200"
        >
          Direction
        </div>
        <div
          onClick={() => openInGoogleMaps(station)}
          className="hover:bg-amber-200"
        >
          Google Maps
        </div>
      </div>
      <hr className="border-t border-gray-300" /> */}
    </div>
  );
};

export default StationListItem;
