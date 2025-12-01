export const addresses = [
  "Ahmedabad, Gujarat, India",
  "Surat, Gujarat, India",
  "Vadodara, Gujarat, India",
  "Rajkot, Gujarat, India",
  "Bhavnagar, Gujarat, India",
  "Jamnagar, Gujarat, India",
  "Junagadh, Gujarat, India",
  "Gandhinagar, Gujarat, India",
  "Anand, Gujarat, India",
  "Nadiad, Gujarat, India",
  "Bharuch, Gujarat, India",
  "Navsari, Gujarat, India",
  "Morbi, Gujarat, India",
  "Surendranagar, Gujarat, India",
  "Porbandar, Gujarat, India",
  "Godhra, Gujarat, India",
  "Dahod, Gujarat, India",
  "Palanpur, Gujarat, India",
  "Valsad, Gujarat, India",
  "Vapi, Gujarat, India",
  "Ankleshwar, Gujarat, India",
  "Bharatpur, Gujarat, India",
  "Mehsana, Gujarat, India",
  "Patan, Gujarat, India",
  "Veraval, Gujarat, India",
  "Amreli, Gujarat, India",
  "Deesa, Gujarat, India",
  "Kheda, Gujarat, India",
  "Himmatnagar, Gujarat, India",
  "Modasa, Gujarat, India",
  "Dholka, Gujarat, India",
  "Khambhat, Gujarat, India",
  "Limbdi, Gujarat, India",
  "Wankaner, Gujarat, India",
  "Botad, Gujarat, India",
];

import dotenv from "dotenv";
dotenv.config();

import axios from "axios";

export const getCoordinatesFromAddress = async (address) => {
  const apiKey = process.env.MAPSCO_API_KEY; // Make sure this is in your .env
  const url = `https://geocode.maps.co/search?q=${encodeURIComponent(
    address
  )}&api_key=${apiKey}`;

  try {
    const res = await axios.get(url);
    const place = res.data[0]; // Get the first result

    if (!place) throw new Error("No geocoding result found");

    return [parseFloat(place.lon), parseFloat(place.lat)]; // GeoJSON format [lng, lat]
  } catch (err) {
    console.error(`Geocoding failed for ${address}:`, err.message);
    // Fallback to Gujarat coordinates
    return [71.2, 22.3]; // Approximate center of Gujarat [lng, lat]
  }
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const testGeocode = async () => {
  for (const address of addresses) {
    const coords = await getCoordinatesFromAddress(address);
    // console.log(`${address} → ${coords[1]}, ${coords[0]}`);
    await sleep(1000); // pause 1 second between requests
  }
};

testGeocode();
