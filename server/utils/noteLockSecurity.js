const { createHash, randomBytes, timingSafeEqual } = require("node:crypto");
const bcrypt = require("bcryptjs");

const UNLOCK_GRANT_TTL_MS = 10 * 60 * 1000;
const PIN_ATTEMPT_LIMIT = 5;
const PIN_BLOCK_DURATION_MS = 60 * 1000;
const BCRYPT_ROUNDS = 12;

const hashUnlockToken = (token) =>
  createHash("sha256").update(token).digest("hex");

const matchesUnlockToken = (token, tokenHash) => {
  if (!token || !tokenHash) {
    return false;
  }

  const providedHash = Buffer.from(hashUnlockToken(token), "hex");
  const storedHash = Buffer.from(tokenHash, "hex");

  return (
    providedHash.length === storedHash.length &&
    timingSafeEqual(providedHash, storedHash)
  );
};

const createUnlockGrant = () => {
  const token = randomBytes(32).toString("base64url");

  return {
    token,
    tokenHash: hashUnlockToken(token),
    expiresAt: new Date(Date.now() + UNLOCK_GRANT_TTL_MS),
  };
};

const isValidPin = (pin) => typeof pin === "string" && /^\d{4}$/.test(pin);

const toSafeNote = (note, { redactContent = false } = {}) => {
  const safeNote = note.toObject ? note.toObject() : { ...note };
  delete safeNote.pinHash;
  delete safeNote.pinFailedAttempts;
  delete safeNote.pinBlockedUntil;
  delete safeNote.unlockTokenHash;
  delete safeNote.unlockTokenUserId;
  delete safeNote.unlockTokenExpiresAt;

  if (safeNote.isLocked) {
    safeNote.content = redactContent ? "" : safeNote.content;
    safeNote.shareToken = undefined;
    safeNote.isPublic = false;
  }

  return safeNote;
};

module.exports = {
  BCRYPT_ROUNDS,
  PIN_ATTEMPT_LIMIT,
  PIN_BLOCK_DURATION_MS,
  UNLOCK_GRANT_TTL_MS,
  bcrypt,
  createUnlockGrant,
  isValidPin,
  matchesUnlockToken,
  toSafeNote,
};
