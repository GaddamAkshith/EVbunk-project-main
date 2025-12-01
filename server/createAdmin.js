import dotenv from "dotenv";
import admin from "./config/firebaseAdmin.js";
import { users } from "./config/mongoCollections.js";
import { validationMethods } from "./helpers/validations.js";
import { ROLES, PROFILE_STATUS } from "./helpers/constants.js";

dotenv.config();

const { isValidEmail, isValidPassword, isValidName, isValidRole } =
  validationMethods;

const seedAdminUser = async () => {
  const email = "gakshithg@gmail.com";
  const password = "Admin@123";
  let role = ROLES.ADMIN;
  let firstName = "Gaddam";
  let lastName = "Akshith";

  try {
    isValidEmail(email);
    isValidPassword(password);
    role = isValidRole(role);
    firstName = isValidName(firstName, "First Name");
    lastName = isValidName(lastName, "Last Name");

    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: `${firstName} ${lastName}`,
    });

    const uid = userRecord.uid;

    const usersCollection = await users();

    await usersCollection.insertOne({
      email,
      role,
      firstName,
      lastName,
      firebaseUID: uid,
      profileStatus: PROFILE_STATUS.APPROVED,
      createdAt: new Date(),
    });

    console.log(
      `${role} user created successfully:\nEmail: ${email}\nUID: ${uid}`
    );
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed user:", error.message || error);
    process.exit(1);
  }
};

seedAdminUser();
