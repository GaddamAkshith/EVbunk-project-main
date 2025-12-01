import User from "../models/usersModel.js";
import { validationMethods } from "../helpers/validations.js";

const verifyUserProfileExists = async (req, res, next) => {
  try {
    const { firebaseUID } = req.user;
    console.log("verifyUserProfileExists middleware: firebaseUID =", firebaseUID);
    validationMethods.isValidString(firebaseUID, "User UID");
    const user = await User.findOne({ firebaseUID: firebaseUID });

    if (!user) {
      console.log("verifyUserProfileExists middleware: User profile incomplete or missing for UID:", firebaseUID);
      return res.status(403).json({
        message: "User profile incomplete. Please complete your profile.",
        redirectTo: "complete-profile",
      });
    }
    console.log("verifyUserProfileExists middleware: User profile found", user);
    req.userProfile = user;
    next();
  } catch (error) {
    console.log("Profile check failed:", error);
    return res
      .status(500)
      .json({ message: error.message || "Internal server error" });
  }
};

export default verifyUserProfileExists;
