import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/herbheaven";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("ADMIN_EMAIL and ADMIN_PASSWORD must be set.");
  process.exit(1);
}

async function seedAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");

    const existing = await User.findOne({ email: ADMIN_EMAIL });
    if (existing) {
      // If user exists but isn't admin, promote them
      if (existing.role !== "admin") {
        existing.role = "admin";
        await existing.save();
        console.log("Existing user promoted to admin.");
      } else {
        console.log("Admin account already exists.");
      }
    } else {
      await User.create({
        name: "Admin",
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: "admin",
      });
      console.log("Admin account created successfully.");
    }

    console.log(`  Email:    ${ADMIN_EMAIL}`);
    console.log("  Password: (hidden)");

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seedAdmin();
