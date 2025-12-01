import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/usersModel.js";

dotenv.config();

async function fixAdminRoles() {
  try {
    if (!process.env.MONGO_URL) {
      console.error("MONGO_URL environment variable is missing.");
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGO_URL, {
      dbName: process.env.MONGO_DATABASE || "eVoltzo",
    });
    console.log("Connected to MongoDB");

    // Find all users with admin email pattern (customize accordingly)
    // You can adjust the filter to target specific email(s) for admin
    const adminEmail = "admin@example.com"; // Change to your admin's email
    const adminUser = await User.findOne({ email: adminEmail });

    if (!adminUser) {
      console.error(`Admin user with email ${adminEmail} not found.`);
      process.exit(1);
    }

    if (adminUser.role === "admin") {
      console.log(`Admin user ${adminEmail} already has role "admin". No update needed.`);
    } else {
      adminUser.role = "admin";
      await adminUser.save();
      console.log(`Admin user ${adminEmail} role updated to "admin".`);
    }

    process.exit(0);
  } catch (error) {
    console.error("Error fixing admin roles:", error);
    process.exit(1);
  }
}

fixAdminRoles();
