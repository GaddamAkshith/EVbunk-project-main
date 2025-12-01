import admin from "../config/firebaseAdmin.js";
import User from "../models/usersModel.js";
import { validationMethods } from "../helpers/validations.js";
import { ROLES, PROFILE_STATUS, DEFAULT_VEHICLE } from "../helpers/constants.js";
import { createStripeCustomer } from "../helpers/stripeServices.js";
import Booking from "../models/bookingsModel.js";
import Station from "../models/stationsModel.js";



const signup = async ({ email, password, role, firstName, lastName }) => {
  try {
    // Validate input
    validationMethods.isValidEmail(email);
    validationMethods.isValidPassword(password);
    role = validationMethods.isValidRole(role);
    firstName = validationMethods.isValidName(firstName, "First Name");
    lastName = validationMethods.isValidName(lastName, "Last Name");

    if (role === ROLES.admin) {
      throw new Error(
        "Unauthorized role. Admin account creation is not allowed via signup."
      );
    }
    const profileStatus =
      role === ROLES.USER ? PROFILE_STATUS.APPROVED : PROFILE_STATUS.PENDING;

    // I commented below line as it was giving error and it is the same below it.
    // const createdUser = await admin.auth().createUser({
    //   email,
    //   password,
    // });

    // Added Stripe customer creation logic during signup. This returns a stripe customer object and the ID from this object can be saved as stripeCustomerId for the current user
    const stripeCustomer = await createStripeCustomer({
      firstName,
      lastName,
      email,
    });

    // Create user in Firebase Authentication
    const firebaseUser = await admin.auth().createUser({
      email,
      password,
    });

    const user_by_email = await User.findOne({email}); //Possible, due to how user deletion works
    let newUser;

    if (!user_by_email) {
      newUser = await User.create({
        firstName,
        lastName,
        email,
        firebaseUID: firebaseUser.uid,
        role,
        profileStatus,
        vehicleType: DEFAULT_VEHICLE,
      });
    //TODO: WOULDN'T KEEPING OLD BOOKINGS BE PROBLEMATIC??????????????????????
    } else { //We "repurpose" the old account
      newUser = user_by_email;
      newUser.firstName = firstName;
      newUser.lastName = lastName;
      newUser.email = email;
      newUser.firebaseUID = firebaseUser.uid;
      newUser.role = role;
      newUser.profileStatus = profileStatus;
      newUser.vehicleType = vehicleType;
      newUser.active = true;
      await newUser.save();
    }

    return {
      uid: newUser.firebaseUID,
      email: newUser.email,
      role: newUser.role,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      profileStatus: newUser.profileStatus,
    };
  } catch (error) {
    console.error("Signup error:", error);
    throw error;
  }
};

const login = async ({ email, idToken }) => {
  try {
    validationMethods.isValidEmail(email);
    idToken = validationMethods.isValidString(idToken, "Firebase ID Token");

    const decodedToken = await admin.auth().verifyIdToken(idToken);

    if (decodedToken.email !== email) {
      throw new Error("Token email does not match provided email");
    }

    const user = await User.findOne({ firebaseUID: decodedToken.uid }).populate("stations");
      // .populate("stations bookings")
      // .populate({
      //   path: "bookings",
      //   populate: {
      //     path: "stations",
      //     model: "Booking"
      //   }
      // });
    
    if (user)
      user.bookings = await Booking.find({user: user._id}).populate("station"); //Temp
    
    if (!user) {
      const error = new Error(
        "Firebase login successful, but user profile is incomplete."
      );
      error.status = 404;
      error.uid = decodedToken.uid;
      error.email = decodedToken.email;
      error.redirectTo = "complete-profile";
      throw error;
    }

    if (user.active !== null && !user.active) {
      const error = new Error("User has been deleted");
      error.status = 410;
      throw error;
    }

    return {
      message: "Login successful",
      user: {
        id: user._id,
        uid: user.firebaseUID,
        firebaseUID: user.firebaseUID,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        profileStatus: user.profileStatus,
        vehicleType: user.vehicleType,
        stations: user.stations,
        bookings: user.bookings,
        stripeCustomerId: user.stripeCustomerId,
        totalEarnings: user.totalEarnings ?? 0,
        withdrawnEarnings: user.withdrawnEarnings ?? 0,
        pendingEarnings: user.pendingEarnings ?? [],
      },
    };
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
};

//Complete the user onboarding. Required after an account is created with
//OAuth2.
const complete = async ({email, idToken, role, firstName, lastName}) => {
  //Input validation
  try {
    validationMethods.isValidEmail(email);
    idToken = validationMethods.isValidString(idToken, "Firebase ID Token");
    role = validationMethods.isValidRole(role);
    firstName = validationMethods.isValidName(firstName, "First Name");
    lastName = validationMethods.isValidName(lastName, "Last Name");

    if (role === ROLES.ADMIN) {
      throw new Error(
        "Unauthorized role. Admin account creation is not allowed via signup."
      );
    }
    let profile_status = (role === ROLES.USER) ? PROFILE_STATUS.APPROVED : PROFILE_STATUS.PENDING;

    //Verify ID
    let decoded_token = await admin.auth().verifyIdToken(idToken);
    if (decoded_token.email !== email)
      throw new Error(`Token email does not match provided email`);

    //Ensure the user is not already created
    //TODO: MAYBE THIS SHOULD JUST REDIRECT TO HOME?
    let find_res = await User.findOne({firebaseUID: decoded_token.uid});
    if (find_res)
      throw new Error(`A user with that email already exists`);

    //Complete user
    let user_by_email = await User.findOne({email});
    let user_res;

    if (!user_by_email) {
      user_res = await User.create({
        firstName,
        lastName,
        email,
        firebaseUID: decoded_token.uid,
        role,
        profileStatus: profile_status,
        vehicleType: DEFAULT_VEHICLE
      });
    } else {
      user_res = user_by_email;
      user_res.firstName = firstName;
      user_res.lastName = lastName;
      user_res.email = email;
      user_res.firebaseUID = decoded_token.uid;
      user_res.role = role;
      user_res.profileStatus = profile_status;
      user_res.vehicleType = DEFAULT_VEHICLE;
      user_res.active = true;
      await user_res.save();
    }

    return {
      uid: user_res.firebaseUID,
      email: user_res.email,
      role: user_res.role,
      firstName: user_res.firstName,
      lastName: user_res.lastName,
      profileStatus: user_res.profileStatus,
    };
  } catch (e) {
    console.error(`Error completing profile: ${e}`);
    throw e;
  }
};

export default { signup, login, complete };
