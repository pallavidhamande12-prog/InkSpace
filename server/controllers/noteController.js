const Note = require("../models/Note");

// CREATE a new note
const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    const note = await Note.create({
      title: title || "Untitled Note",
      content: content || "",
      userId: req.user.uid,
    });

    res.status(201).json({
      success: true,
      message: "Note created successfully!",
      note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create note.",
    });
  }
};

// GET all notes belonging to the logged-in user
const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      userId: req.user.uid,
    }).sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch notes.",
    });
  }
};

// GET a single note
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.uid,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found.",
      });
    }

    res.status(200).json({
      success: true,
      note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch note.",
    });
  }
};

// UPDATE a note
const updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    const note = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.uid,
      },
      { title, content },
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Note updated successfully!",
      note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update note.",
    });
  }
};

// DELETE a note
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.uid,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Note deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete note.",
    });
  }
};

module.exports = {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
};