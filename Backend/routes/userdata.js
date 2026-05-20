import express from "express";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// ─── BOOKMARKS ───────────────────────────────────────────

// GET /api/user/bookmarks — Get all bookmarked plant IDs
router.get("/bookmarks", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("bookmarks");
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ bookmarks: user.bookmarks });
  } catch (err) {
    console.error("Get bookmarks error:", err);
    res.status(500).json({ error: "Failed to fetch bookmarks." });
  }
});

// POST /api/user/bookmarks — Add a bookmark
router.post("/bookmarks", auth, async (req, res) => {
  try {
    const { plantId } = req.body;
    if (plantId === undefined) {
      return res.status(400).json({ error: "plantId is required." });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    if (user.bookmarks.includes(plantId)) {
      return res.json({
        message: "Already bookmarked.",
        bookmarks: user.bookmarks,
      });
    }

    user.bookmarks.push(plantId);
    await user.save();
    res.json({ message: "Bookmark added.", bookmarks: user.bookmarks });
  } catch (err) {
    console.error("Add bookmark error:", err);
    res.status(500).json({ error: "Failed to add bookmark." });
  }
});

// DELETE /api/user/bookmarks/:plantId — Remove a bookmark
router.delete("/bookmarks/:plantId", auth, async (req, res) => {
  try {
    const plantId = req.params.plantId;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    user.bookmarks = user.bookmarks.filter(
      (id) => String(id) !== String(plantId)
    );
    await user.save();
    res.json({ message: "Bookmark removed.", bookmarks: user.bookmarks });
  } catch (err) {
    console.error("Remove bookmark error:", err);
    res.status(500).json({ error: "Failed to remove bookmark." });
  }
});

// ─── NOTES ───────────────────────────────────────────────

// GET /api/user/notes — Get all notes
router.get("/notes", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("notes");
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ notes: user.notes });
  } catch (err) {
    console.error("Get notes error:", err);
    res.status(500).json({ error: "Failed to fetch notes." });
  }
});

// POST /api/user/notes — Add a note
router.post("/notes", auth, async (req, res) => {
  try {
    const { plantId, plantName, content } = req.body;
    if (!plantId || !content) {
      return res
        .status(400)
        .json({ error: "plantId and content are required." });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    user.notes.push({ plantId, plantName: plantName || "", content });
    await user.save();

    res.status(201).json({ message: "Note added.", notes: user.notes });
  } catch (err) {
    console.error("Add note error:", err);
    res.status(500).json({ error: "Failed to add note." });
  }
});

// PUT /api/user/notes/:noteId — Update a note
router.put("/notes/:noteId", auth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: "content is required." });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    const note = user.notes.id(req.params.noteId);
    if (!note) return res.status(404).json({ error: "Note not found." });

    note.content = content;
    await user.save();
    res.json({ message: "Note updated.", notes: user.notes });
  } catch (err) {
    console.error("Update note error:", err);
    res.status(500).json({ error: "Failed to update note." });
  }
});

// DELETE /api/user/notes/:noteId — Delete a note
router.delete("/notes/:noteId", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    const noteIndex = user.notes.findIndex(
      (n) => n._id.toString() === req.params.noteId
    );
    if (noteIndex === -1)
      return res.status(404).json({ error: "Note not found." });

    user.notes.splice(noteIndex, 1);
    await user.save();
    res.json({ message: "Note deleted.", notes: user.notes });
  } catch (err) {
    console.error("Delete note error:", err);
    res.status(500).json({ error: "Failed to delete note." });
  }
});

export default router;
