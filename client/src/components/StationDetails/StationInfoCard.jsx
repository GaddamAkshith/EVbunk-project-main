import React from "react";
import { Link } from "react-router-dom";
import "./StationInfoCard.css";

// {
//     name,
//     description,
//     chargerType,
//     pricePerSession,
//     averageRating,
//     reviewCount,
//     location: {
//       address,
//       city,
//       state,
//       zip
//     }
//   }

const StationInfoCard = ({
  id,
  name,
  description,
  chargerType,
  pricePerSession,
  reviews,
  location,
}) => {
  const reviewCount = reviews?.length;
  let averageRating = 0;

  if (reviewCount > 0) {
    averageRating = reviews?.reduce((acc, cur) => cur.rating + acc, 0) / reviews?.length;
  }

  averageRating = averageRating?.toFixed(1);


  return (
    <div className="station-card">
      <h2 className="station-title">{name}</h2>
      <p className="station-address">
        {location?.address}, {location?.city}, {location?.state} {location?.zip}
      </p>

      <div className="station-meta">
        <span className="station-badge">{chargerType}</span>
        <span className="station-price">
          ₹{pricePerSession?.toFixed(2)} per 15 min
        </span>
      </div>

      {description && <p className="station-description">{description}</p>}

      <div className="station-rating">
        <span className="rating-stars">★</span>
        <span className="rating-value">{averageRating} / 5</span>
        <span className="rating-count">
          (
          {reviews?.length > 0 ?
            <Link to={`/stations/${id}/reviews`} className='font-medium text-blue-600 dark:text-blue-500 hover:font-bold'>
              {reviewCount} reviews
            </Link>
          :
          <>{reviewCount} reviews</>
          }
          )
        </span>
      </div>
    </div>
  );
};

export default StationInfoCard;
