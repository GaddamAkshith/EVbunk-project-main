import admin from "../config/firebaseAdmin.js";
import User from "../models/usersModel.js";

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    console.log("verifyToken middleware: Authorization header =", authHeader);
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized: Missing token" });
    }

    const idToken = authHeader.split(" ")[1];
    console.log("verifyToken middleware: Verifying idToken");
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    console.log("verifyToken middleware: Decoded token:", decodedToken);

    const user = await User.findOne({ firebaseUID: decodedToken.uid });
    if (!user) {
      console.log("verifyToken middleware: User profile not found for uid:", decodedToken.uid);
      return res.status(403).json({ message: "User profile not found" });
    }
    console.log("verifyToken middleware: Found user:", user);

    req.user = user;
    next();
  } catch (error) {
    console.error("verifyToken error:", error);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

export default verifyToken;
