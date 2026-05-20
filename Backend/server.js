import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import userdataRoutes from "./routes/userdata.js";
import adminRoutes from "./routes/admin.js";
import plantRoutes from "./routes/plants.js";
import plantAudioRoutes from "./routes/plantAudio.js";
import sageRoutes from "./routes/sage.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploaded plant images statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Connect to MongoDB
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/herbheaven";
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Auth & User routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/user", userdataRoutes);
app.use("/api/admin/plants", plantRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/plants", plantAudioRoutes);
app.use("/api/sage", sageRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
