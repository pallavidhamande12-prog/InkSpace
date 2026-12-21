const express = require("express");
const router = express.Router();

const verifyFirebaseToken = require("../middleware/authMiddleware");

const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
} = require("../controllers/noteController");

// All routes require Firebase authentication
router.use(verifyFirebaseToken);

// Create a note
router.post("/", createNote);

// Get all notes
router.get("/", getNotes);

// Get a specific note
router.get("/:id", getNoteById);

// Update a note
router.put("/:id", updateNote);

// Delete a note
router.delete("/:id", deleteNote);

module.exports = router;