import express from "express";
import { authFunctions } from "../data/index.js";
import { validationMethods } from "../helpers/validations.js";
import { ROLES } from "../helpers/constants.js";
import admin from "../config/firebaseAdmin.js";

const router = express.Router();

// ✅ SIGNUP
router.post("/signup", async (req, res) => {
  const { email, password, role, firstName, lastName } = req.body;

  try {
    validationMethods.isValidEmail(email);
    validationMethods.isValidPassword(password);
    const validRole = validationMethods.isValidRole(role);
    const validFirst = validationMethods.isValidName(firstName, "First Name");
    const validLast = validationMethods.isValidName(lastName, "Last Name");

    if (validRole === ROLES.ADMIN) {
      throw new Error("Admin signup not allowed from UI. Create manually.");
    }

    const user = await authFunctions.signup({
      email,
      password,
      role: validRole,
      firstName: validFirst,
      lastName: validLast,
    });

    const firebaseToken = await admin.auth().createCustomToken(user.firebaseUID);

    res.status(201).json({
      message: "User registered successfully",
      user,
      token: firebaseToken,
    });
  } catch (error) {
    console.error("Signup error:", error.message);
    return res.status(400).json({ message: error.message });
  }
});

// ✅ LOGIN
router.post("/login", async (req, res) => {
  const { email, idToken } = req.body;

  try {
    validationMethods.isValidEmail(email);
    const token = validationMethods.isValidString(idToken, "Firebase ID Token");

    const { message, user } = await authFunctions.login({ email, idToken: token });

    req.session.user = {
      firebaseUID: user.firebaseUID,
      role: user.role,
      email: user.email,
    };

    res.status(200).json({ message, user });
  } catch (error) {
    console.error("Login failed:", error.message);

    return res.status(error.status || 400).json({
      message: error.message,
      redirectTo: error.redirectTo || undefined,
    });
  }
});

// ✅ LOGOUT
router.post("/logout", (req, res) => {
  if (!req.session) return res.status(200).json({ message: "Already logged out" });

  req.session.destroy(() => {
    res.clearCookie("AuthenticationState");
    res.status(200).json({ message: "Logged out successfully" });
  });
});

// ✅ COMPLETE PROFILE
router.post("/complete", async (req, res) => {
  const { email, idToken, role, firstName, lastName } = req.body;

  try {
    validationMethods.isValidEmail(email);
    const token = validationMethods.isValidString(idToken, "Firebase ID Token");
    const validRole = validationMethods.isValidRole(role);
    const validFirst = validationMethods.isValidName(firstName, "First Name");
    const validLast = validationMethods.isValidName(lastName, "Last Name");

    if (validRole === ROLES.ADMIN) {
      throw new Error("Admin signup not allowed from UI. Create manually.");
    }

    const user = await authFunctions.complete({
      email,
      idToken: token,
      role: validRole,
      firstName: validFirst,
      lastName: validLast,
    });

    res.status(201).json({ message: "Profile completed", user });
  } catch (e) {
    console.error("Error completing profile:", e.message);
    res.status(400).json({ message: e.message });
  }
});

export default router;
