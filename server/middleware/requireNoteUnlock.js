const Note = require("../models/Note");
const { matchesUnlockToken } = require("../utils/noteLockSecurity");

const requireNoteUnlock = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.uid,
    }).select(
      "+unlockTokenHash +unlockTokenUserId +unlockTokenExpiresAt",
    );

    if (!note || !note.isLocked) {
      return next();
    }

    const token = req.get("X-Note-Unlock");
    const isGrantValid =
      note.unlockTokenUserId === req.user.uid &&
      note.unlockTokenExpiresAt &&
      note.unlockTokenExpiresAt.getTime() > Date.now() &&
      matchesUnlockToken(token, note.unlockTokenHash);

    if (!isGrantValid) {
      return res.status(423).json({
        success: false,
        message: "Unlock this note with its PIN to continue.",
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = requireNoteUnlock;
