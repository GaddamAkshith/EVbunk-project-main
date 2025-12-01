import authRoutes from "./auth.js";
import adminRoutes from "./admin.js";
import providerRoutes from "./provider.js";
import bookingRoutes from "./bookings.js";
import stations from "./stations.js";
import userRoutes from "./users.js";
import paymentRoutes from "./payments.js";
import webhookRoutes from "./webhooks.js";
import geocodeRoutes from "./geocode.js";

import roleCheck from "../middleware/roleCheck.js";
import authenticateFirebase from "../middleware/authenticateFirebase.js";
import { ROLES } from "../helpers/constants.js";

const constructorMethod = (app) => {
  app.use("/auth", authRoutes);
  app.use("/users", authenticateFirebase, userRoutes);
  app.use("/admin", adminRoutes);
  app.use("/providers", roleCheck(["provider"]), providerRoutes);
  app.use("/bookings", bookingRoutes);
  app.use("/payments", paymentRoutes);
  app.use("/webhooks", webhookRoutes);

  // app.use("/stations", stations);
  app.use("/stations", authenticateFirebase, stations);

  app.use("*", (req, res) => {
    res.status(404).json({ error: "Route Not found" });
  });
};

export default constructorMethod;
