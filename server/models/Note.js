const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      default: "Untitled Note",
    },

    content: {
      type: String,
      default: "",
    },

    userId: {
      type: String,
      required: true,
      index: true,
    },

    isPublic: {
      type: Boolean,
      default: false,
    },

    shareToken: {
      type: String,
      unique: true,
      sparse: true,
    },

    isFavourite: {
      type: Boolean,
      default: false,
    },

    isLocked: {
      type: Boolean,
      default: false,
    },

    pinHash: {
      type: String,
      select: false,
    },

    pinFailedAttempts: {
      type: Number,
      default: 0,
      select: false,
    },

    pinBlockedUntil: {
      type: Date,
      select: false,
    },

    unlockTokenHash: {
      type: String,
      select: false,
    },

    unlockTokenUserId: {
      type: String,
      select: false,
    },

    unlockTokenExpiresAt: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

const Note = mongoose.model("Note", noteSchema);

module.exports = Note;