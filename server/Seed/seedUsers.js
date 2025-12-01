import mongoose from "mongoose";
import dotenv from "dotenv";
import admin from "../config/firebaseAdmin.js";
import User from "../models/usersModel.js";

dotenv.config();

export const seedUsers = async (userDataArray) => {
  let shouldDisconnect = false;

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(process.env.MONGO_URL, { dbName: "eVoltzo" });
    shouldDisconnect = true;
    console.log("Connected to MongoDB in User seed file.");
  }
  const createdUsers = [];

  for (const userData of userDataArray) {
    const {
      email,
      password,
      firstName,
      lastName,
      role = "user",
      vehicleType = "sedan",
    } = userData;

    try {
      const random4Digit = Math.floor(1000 + Math.random() * 9000);
      const [local, domain] = email.split("@");
      const modifiedEmail = `${local}+${random4Digit}@${domain}`;

      let userRecord;
      try {
        userRecord = await admin.auth().createUser({
          email: modifiedEmail,
          password,
          displayName: `${firstName} ${lastName}`,
        });
      } catch (err) {
        if (err.code === "auth/email-already-exists") {
          userRecord = await admin.auth().getUserByEmail(modifiedEmail);
          console.warn(`Firebase user already exists: ${modifiedEmail}`);
        } else {
          throw err;
        }
      }

      const firebaseUID = userRecord.uid;

      const userDoc = await User.findOneAndUpdate(
        { firebaseUID },
        {
          email: modifiedEmail,
          firebaseUID,
          firstName,
          lastName,
          role,
          profileStatus: role === "provider" ? "approved" : "approved",
          vehicleType,
        },
        { new: true, upsert: true }
      );

      createdUsers.push(userDoc);
      console.log(
        `${role} user created: ${modifiedEmail} (UID: ${firebaseUID})`
      );
    } catch (err) {
      console.error(`Failed to create user ${email}:`, err.message || err);
    }
  }

  if (shouldDisconnect) {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }

  return createdUsers;
};

// Example usage
export const seedUserData = [
  // Admins
  {
    email: "admin1@evoltzo.com",
    password: "AdminOne@1234",
    firstName: "Akshith",
    lastName: "Gaddam",
    role: "admin",
  },
  {
    email: "admin2@evoltzo.com",
    password: "AdminTwo@1234",
    firstName: "Gautam",
    lastName: "Vaswani",
    role: "admin",
  },

  // Providers
  {
    email: "provider1@evoltzo.com",
    password: "Provider@1234",
    firstName: "Ravi",
    lastName: "Kumar",
    role: "provider",
  },
  {
    email: "provider2@evoltzo.com",
    password: "Provider@1234",
    firstName: "Nina",
    lastName: "Singh",
    role: "provider",
  },
  {
    email: "provider3@evoltzo.com",
    password: "Provider@1234",
    firstName: "Carlos",
    lastName: "Martinez",
    role: "provider",
  },
  {
    email: "provider4@evoltzo.com",
    password: "Provider@1234",
    firstName: "BUNNY",
    lastName: "GOUD",
    role: "provider",
  },

  // Users
  {
    email: "user1@evoltzo.com",
    password: "User@1234",
    firstName: "David",
    lastName: "Lee",
    role: "user",
  },
  {
    email: "user2@evoltzo.com",
    password: "User@1234",
    firstName: "Fatima",
    lastName: "Ali",
    role: "user",
  },
  {
    email: "user3@evoltzo.com",
    password: "User@1234",
    firstName: "Kevin",
    lastName: "Brown",
    role: "user",
  },
  {
    email: "user4@evoltzo.com",
    password: "User@1234",
    firstName: "Sophia",
    lastName: "Nguyen",
    role: "user",
  },
];
await seedUsers(seedUserData);
