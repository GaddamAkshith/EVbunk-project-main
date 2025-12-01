import express from "express";
const app = express();
import dotenv from "dotenv";
dotenv.config();

import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import mongoose from "mongoose";

import configRoutes from "./routes/index.js";
import applyMiddlewares from "./middleware/index.js";
import xssMiddleware from "./middleware/xss.js";

import webhookRoutes from "./routes/webhooks.js"; // <-- STRIPE webhook
import adminRoutes from "./routes/admin.js";
import geocodeRoutes from "./routes/geocodeRoutes.js";

import { NODE_ENV, MONGO_COLLECTIONS } from "./helpers/constants.js";

// ---------------- CORS SETUP (must be first) ---------------- //
const corsOptions = {
  origin: ["http://localhost:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// ---------------- STRIPE WEBHOOK (must come BEFORE json parser) ---------------- //
app.use("/payments/webhook", webhookRoutes); // raw body

// ---------------- BODY PARSER ---------------- //
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// Remove duplicate slashes
app.use((req, res, next) => {
  if (req.url) req.url = req.url.replace(/([^:]\/)\/+/g, "$1");
  next();
});

// ---------------- SECURITY MIDDLEWARE ---------------- //
app.use(xssMiddleware);

// ---------------- DATABASE CONNECTION ---------------- //
try {
  if (process.env.MONGO_URL) {
    mongoose
      .connect(process.env.MONGO_URL, { dbName: "eVoltzo" })
      .then(() => console.log("✅ MongoDB connected!"))
      .catch((err) => console.error("❌ MongoDB connection error:", err));
  } else {
    console.warn("⚠ MONGO_URL not found in .env");
  }
} catch (error) {
  console.error("Error connecting to MongoDB:", error.message);
}

// ---------------- SESSION CONFIG ---------------- //
try {
  if (process.env.MONGO_URL) {
    app.use(
      session({
        secret: process.env.SESSION_SECRET || "default-secret",
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
          mongoUrl: process.env.MONGO_URL,
          dbName: process.env.MONGO_DATABASE || "eVoltzo",
          collectionName: MONGO_COLLECTIONS.SESSIONS,
        }),
        cookie: {
          httpOnly: true,
          secure: process.env.NODE_ENV === NODE_ENV.PROD,
          maxAge: 7 * 24 * 60 * 60 * 1000,
        },
      })
    );
  }
} catch (error) {
  console.error("Error setting session:", error.message);
}

// ---------------- REGISTER ROUTES ---------------- //
app.use("/admin", adminRoutes);
app.use("/geocode", geocodeRoutes);

// Shared middlewares
applyMiddlewares(app);

// all API routes
configRoutes(app);

// ---------------- 404 HANDLER ---------------- //
app.use((req, res) => {
  console.warn(`404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: "Route Not Found" });
});

// ---------------- SERVER START ---------------- //
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});
