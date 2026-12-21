const Note = require("../models/Note");
const { randomBytes } = require("node:crypto");
const {
  BCRYPT_ROUNDS,
  PIN_ATTEMPT_LIMIT,
  PIN_BLOCK_DURATION_MS,
  bcrypt,
  createUnlockGrant,
  isValidPin,
  toSafeNote,
} = require("../utils/noteLockSecurity");

const noteOwnerQuery = (req) => ({
  _id: req.params.id,
  userId: req.user.uid,
});

const clearUnlockGrant = (note) => {
  note.unlockTokenHash = undefined;
  note.unlockTokenUserId = undefined;
  note.unlockTokenExpiresAt = undefined;
};

const verifyNotePin = async (req, res, note) => {
  const now = new Date();
  if (note.pinBlockedUntil && note.pinBlockedUntil > now) {
    res.status(429).json({
      success: false,
      message: "Too many incorrect PIN attempts. Try again in one minute.",
    });
    return false;
  }

  const { pin } = req.body;
  const isCorrect = isValidPin(pin) && await bcrypt.compare(pin, note.pinHash);

  if (!isCorrect) {
    const storedAttempts = note.pinFailedAttempts || 0;
    const expiredBlock =
      note.pinBlockedUntil && note.pinBlockedUntil <= now;
    const attempts = expiredBlock ? 0 : storedAttempts;
    const update = expiredBlock
      ? {
          $set: {
            pinFailedAttempts: 1,
            pinBlockedUntil: null,
          },
        }
      : {
          $inc: { pinFailedAttempts: 1 },
        };

    if (attempts + 1 >= PIN_ATTEMPT_LIMIT) {
      update.$set = {
        ...update.$set,
        pinBlockedUntil: new Date(Date.now() + PIN_BLOCK_DURATION_MS),
      };
    }

    const updatedNote = await Note.findOneAndUpdate(
      {
        ...noteOwnerQuery(req),
        isLocked: true,
        pinFailedAttempts: storedAttempts,
        $or: [
          { pinBlockedUntil: { $exists: false } },
          { pinBlockedUntil: null },
          { pinBlockedUntil: { $lte: now } },
        ],
      },
      update,
      { new: true },
    );

    if (!updatedNote || attempts + 1 >= PIN_ATTEMPT_LIMIT) {
      res.status(429).json({
        success: false,
        message: "Too many incorrect PIN attempts. Try again in one minute.",
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Incorrect PIN.",
      });
    }
    return false;
  }

  note.pinFailedAttempts = 0;
  note.pinBlockedUntil = undefined;
  return true;
};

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
      note: toSafeNote(note, { redactContent: note.isLocked }),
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
      notes: notes.map((note) =>
        toSafeNote(note, { redactContent: note.isLocked }),
      ),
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
      note: toSafeNote(note),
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
      note: toSafeNote(note),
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

// UPDATE favorite status for a note belonging to the logged-in user
const updateNoteFavorite = async (req, res) => {
  try {
    const { isFavourite } = req.body;

    if (typeof isFavourite !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Favorite status must be a boolean.",
      });
    }

    const note = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.uid,
      },
      { isFavourite },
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
      message: "Favorite status updated successfully.",
      note: toSafeNote(note, { redactContent: note.isLocked }),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update favorite status.",
    });
  }
};

// GET a currently shared note by its unguessable public token
const getPublicNoteByShareToken = async (req, res) => {
  try {
    const note = await Note.findOne({
      shareToken: req.params.shareToken,
      isPublic: true,
      isLocked: { $ne: true },
    }).select("title content -_id");

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Shared note not found.",
      });
    }

    res.status(200).json({
      success: true,
      note: {
        title: note.title,
        content: note.content,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch shared note.",
    });
  }
};

// Enable or disable public sharing for a note owned by the logged-in user
const updateNoteSharing = async (req, res) => {
  try {
    const { isPublic } = req.body;

    if (typeof isPublic !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Sharing status must be a boolean.",
      });
    }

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

    if (note.isLocked && isPublic) {
      return res.status(409).json({
        success: false,
        message: "Unlock protection must be removed before sharing this note.",
      });
    }

    note.isPublic = isPublic;

    if (isPublic) {
      if (!note.shareToken) {
        note.shareToken = randomBytes(32).toString("base64url");
      }
    } else {
      note.shareToken = undefined;
    }

    await note.save();

    res.status(200).json({
      success: true,
      message: isPublic
        ? "Note sharing enabled."
        : "Note sharing disabled.",
      note: toSafeNote(note, { redactContent: note.isLocked }),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Could not generate a unique sharing link. Please try again.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update note sharing.",
    });
  }
};

const lockNote = async (req, res) => {
  try {
    const { pin } = req.body;
    if (!isValidPin(pin)) {
      return res.status(400).json({
        success: false,
        message: "PIN must contain exactly four digits.",
      });
    }

    const note = await Note.findOne(noteOwnerQuery(req)).select("+pinHash");
    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found.",
      });
    }
    if (note.isLocked) {
      return res.status(409).json({
        success: false,
        message: "This note is already locked.",
      });
    }

    note.pinHash = await bcrypt.hash(pin, BCRYPT_ROUNDS);
    note.isLocked = true;
    note.isPublic = false;
    note.shareToken = undefined;
    note.pinFailedAttempts = 0;
    note.pinBlockedUntil = undefined;
    clearUnlockGrant(note);
    await note.save();

    return res.status(200).json({
      success: true,
      message: "Note locked successfully.",
      note: toSafeNote(note, { redactContent: true }),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to lock note.",
    });
  }
};

const unlockNote = async (req, res) => {
  try {
    const note = await Note.findOne(noteOwnerQuery(req)).select(
      "+pinHash +pinFailedAttempts +pinBlockedUntil",
    );
    if (!note || !note.isLocked) {
      return res.status(404).json({
        success: false,
        message: "Locked note not found.",
      });
    }

    if (!(await verifyNotePin(req, res, note))) {
      return;
    }

    const grant = createUnlockGrant();
    note.unlockTokenHash = grant.tokenHash;
    note.unlockTokenUserId = req.user.uid;
    note.unlockTokenExpiresAt = grant.expiresAt;
    await note.save();

    return res.status(200).json({
      success: true,
      message: "Note unlocked.",
      note: toSafeNote(note),
      unlockToken: grant.token,
      expiresAt: grant.expiresAt,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to unlock note.",
    });
  }
};

const relockNote = async (req, res) => {
  try {
    const note = await Note.findOne(noteOwnerQuery(req));
    if (!note || !note.isLocked) {
      return res.status(404).json({
        success: false,
        message: "Locked note not found.",
      });
    }

    clearUnlockGrant(note);
    await note.save();

    return res.status(200).json({
      success: true,
      message: "Note locked again.",
      note: toSafeNote(note, { redactContent: true }),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to lock note again.",
    });
  }
};

const removeNoteLock = async (req, res) => {
  try {
    const note = await Note.findOne(noteOwnerQuery(req)).select(
      "+pinHash +pinFailedAttempts +pinBlockedUntil",
    );
    if (!note || !note.isLocked) {
      return res.status(404).json({
        success: false,
        message: "Locked note not found.",
      });
    }

    if (!(await verifyNotePin(req, res, note))) {
      return;
    }

    note.isLocked = false;
    note.pinHash = undefined;
    note.pinFailedAttempts = 0;
    note.pinBlockedUntil = undefined;
    clearUnlockGrant(note);
    await note.save();

    return res.status(200).json({
      success: true,
      message: "Note protection removed.",
      note: toSafeNote(note),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove note protection.",
    });
  }
};

module.exports = {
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
};