import express from "express";
import axios from "axios";

const router = express.Router();

router.get("/search", async (req, res) => {
  try {
    const { address } = req.query;
    if (!address) {
      return res.status(400).json({ message: "Address is required" });
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&addressdetails=1&limit=1`;

    console.log("🌍 Fetching:", url);

    const response = await axios.get(url, {
      headers: {
        "User-Agent": "EVRechargeApp/1.0 (contact@example.com)", // required by Nominatim
      },
    });

    console.log("📦 Response:", response.data);

    if (!response.data || response.data.length === 0) {
      return res.status(404).json({ message: "Location not found" });
    }

    res.status(200).json(response.data);
  } catch (error) {
    console.error("Geocode API Error:", error.message);
    res.status(500).json({ message: "Failed to fetch location data" });
  }
});

export default router;
