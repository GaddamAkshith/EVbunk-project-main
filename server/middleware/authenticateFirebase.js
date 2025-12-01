import admin from "../config/firebaseAdmin.js";
import User from "../models/usersModel.js";

const authenticateFirebase = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    console.error("Unauthorized request - No token provided");
    return res
      .status(401)
      .json({ message: "Unauthorized - No token provided" });
  }

  const token = authHeader.split("Bearer ")[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    const dbUser = await User.findOne({ firebaseUID: decodedToken.uid });

    if (!dbUser) {
      console.error("Unauthorized request - User not found in database");
      return res.status(404).json({ message: "User not found in database" });
    }

    // Before it was replacig the original user which had usefull info such as role so changed it
    req.user = {
      firebaseUser: decodedToken,
      ...dbUser.toObject(),
    }; // contains uid, email, etc.
    next();
  } catch (error) {
    console.error("Unauthorized request - Invalid token", error);
    return res.status(401).json({ message: "Unauthorized - Invalid token" });
  }
};

export default authenticateFirebase;
