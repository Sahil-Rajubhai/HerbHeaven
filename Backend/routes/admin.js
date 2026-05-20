import express from "express";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();

// All admin routes require auth + admin role
router.use(auth, adminOnly);

// ─── DASHBOARD STATS ───────────────────────────────────
// GET /api/admin/stats
router.get("/stats", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const roleBreakdown = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]);

    // Count total plants from plant.json
    let totalPlants = 0;
    try {
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const plantPath = path.resolve(
        __dirname,
        "../../Frontend/public/plant.json"
      );
      if (fs.existsSync(plantPath)) {
        const data = JSON.parse(fs.readFileSync(plantPath, "utf-8"));
        totalPlants = Array.isArray(data?.plants) ? data.plants.length : 0;
      }
    } catch (e) {
      console.error("Could not read plant.json:", e.message);
    }

    // Count total bookmarks and notes across all users
    const bookmarkStats = await User.aggregate([
      { $project: { bookmarkCount: { $size: "$bookmarks" } } },
      { $group: { _id: null, total: { $sum: "$bookmarkCount" } } },
    ]);
    const noteStats = await User.aggregate([
      { $project: { noteCount: { $size: "$notes" } } },
      { $group: { _id: null, total: { $sum: "$noteCount" } } },
    ]);

    // Recent signups (last 7 days)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentSignups = await User.countDocuments({
      createdAt: { $gte: weekAgo },
    });

    res.json({
      totalUsers,
      totalPlants,
      totalBookmarks: bookmarkStats[0]?.total || 0,
      totalNotes: noteStats[0]?.total || 0,
      recentSignups,
      roleBreakdown: roleBreakdown.reduce((acc, r) => {
        acc[r._id] = r.count;
        return acc;
      }, {}),
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ error: "Failed to fetch stats." });
  }
});

// ─── USER MANAGEMENT ───────────────────────────────────
// GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users." });
  }
});

// DELETE /api/admin/users/:id
router.delete("/users/:id", async (req, res) => {
  try {
    const userToDelete = await User.findById(req.params.id);
    if (!userToDelete) {
      return res.status(404).json({ error: "User not found." });
    }
    // Prevent admin from deleting themselves
    if (String(userToDelete._id) === String(req.userId)) {
      return res.status(400).json({ error: "Cannot delete your own account." });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete user." });
  }
});

export default router;
