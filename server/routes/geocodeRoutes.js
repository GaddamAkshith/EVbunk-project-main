// import express from "express";
// import axios from "axios";

// const router = express.Router();

// // ✅ Proxy route: /geocode/search?address=...
// router.get("/search", async (req, res) => {
//   try {
//     const { address } = req.query;
//     if (!address) return res.status(400).json({ message: "Address is required" });

//     // Forward request to Nominatim
//     const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
//       address
//     )}&format=json`;

//     const response = await axios.get(url, {
//       headers: { "User-Agent": "YourAppName/1.0 (your_email@example.com)" },
//     });

//     res.json(response.data);
//   } catch (error) {
//     console.error("Geocode error:", error.message);
//     res.status(500).json({ message: "Failed to fetch geocode data" });
//   }
// });

// export default router;

import express from "express";
import axios from "axios";

const router = express.Router();

// Geocode Proxy: /geocode/search?address=
router.get("/search", async (req, res) => {
  try {
    const { address } = req.query;
    if (!address) {
      return res.status(400).json({ message: "Address is required" });
    }

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      address
    )}&format=json&limit=5`;

    const response = await axios.get(url, {
      headers: { "User-Agent": "EvBunk/1.0 (support@evbunk.com)" },
    });

    return res.status(200).json(response.data);
  } catch (error) {
    console.error("⚠ Geocode error:", error?.response?.data || error.message);
    return res.status(500).json({ message: "Failed to fetch geocode data" });
  }
});

export default router;
