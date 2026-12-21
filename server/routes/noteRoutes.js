const express = require("express");
const router = express.Router();

const verifyFirebaseToken = require("../middleware/authMiddleware");
const requireNoteUnlock = require("../middleware/requireNoteUnlock");

const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  updateNoteFavorite,
  getPublicNoteByShareToken,
  updateNoteSharing,
  lockNote,
  unlockNote,
  relockNote,
  removeNoteLock,
} = require("../controllers/noteController");

// Public link access is token-based and returns an allow-listed note payload.
router.get("/public/:shareToken", getPublicNoteByShareToken);

// All routes require Firebase authentication
router.use(verifyFirebaseToken);

// Create a note
router.post("/", createNote);

// Get all notes
router.get("/", getNotes);

// Get a specific note
router.get("/:id", requireNoteUnlock, getNoteById);

// Update favorite status
router.patch("/:id/favorite", updateNoteFavorite);

// Enable or disable public sharing for an owned note
router.patch("/:id/sharing", updateNoteSharing);

// PIN management routes; unlock and lock removal verify the PIN themselves.
router.post("/:id/lock", lockNote);
router.post("/:id/unlock", unlockNote);
router.post("/:id/lock-again", relockNote);
router.delete("/:id/lock", removeNoteLock);

// Update a note
router.put("/:id", requireNoteUnlock, updateNote);

// Delete a note
router.delete("/:id", deleteNote);

module.exports = router;