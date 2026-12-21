const assert = require("node:assert/strict");
const { test } = require("node:test");
const Note = require("../models/Note");
const {
  bcrypt,
  createUnlockGrant,
  isValidPin,
  matchesUnlockToken,
  toSafeNote,
} = require("../utils/noteLockSecurity");
const {
  getNotes,
  lockNote,
  unlockNote,
} = require("../controllers/noteController");
const requireNoteUnlock = require("../middleware/requireNoteUnlock");

test("PIN validation and unlock grants use the expected formats", async () => {
  assert.equal(isValidPin("0042"), true);
  assert.equal(isValidPin("42"), false);
  assert.equal(isValidPin("12a4"), false);

  const hash = await bcrypt.hash("0042", 4);
  assert.notEqual(hash, "0042");
  assert.equal(await bcrypt.compare("0042", hash), true);

  const grant = createUnlockGrant();
  assert.equal(matchesUnlockToken(grant.token, grant.tokenHash), true);
  assert.equal(matchesUnlockToken(`${grant.token}x`, grant.tokenHash), false);
  assert.equal(grant.expiresAt > new Date(), true);
});

test("locked note serialization redacts content and secret fields", () => {
  const note = {
    _id: "note-id",
    title: "Private",
    content: "confidential",
    isLocked: true,
    isPublic: true,
    shareToken: "old-public-token",
    pinHash: "bcrypt-hash",
    pinFailedAttempts: 3,
    pinBlockedUntil: new Date(),
    unlockTokenHash: "grant-hash",
    unlockTokenUserId: "uid",
    unlockTokenExpiresAt: new Date(),
    toObject() {
      return { ...this };
    },
  };

  const safeNote = toSafeNote(note, { redactContent: true });

  assert.equal(safeNote.content, "");
  assert.equal(safeNote.isPublic, false);
  assert.equal(safeNote.shareToken, undefined);
  assert.equal("pinHash" in safeNote, false);
  assert.equal("pinFailedAttempts" in safeNote, false);
  assert.equal("unlockTokenHash" in safeNote, false);
});

test("locking a shared note revokes its link and note lists redact its content", async (t) => {
  const originalFindOne = Note.findOne;
  const originalFind = Note.find;
  const note = {
    _id: "shared-note-id",
    userId: "owner-uid",
    title: "Shared secret",
    content: "private body",
    isLocked: false,
    isPublic: true,
    shareToken: "public-token",
    pinFailedAttempts: 0,
    async save() {},
    toObject() {
      const { save, ...plainNote } = this;
      return { ...plainNote };
    },
  };
  t.after(() => {
    Note.findOne = originalFindOne;
    Note.find = originalFind;
  });

  Note.findOne = () => ({
    select: async () => note,
  });

  const makeResponse = () => ({
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  });

  const lockResponse = makeResponse();
  await lockNote(
    {
      params: { id: note._id },
      user: { uid: note.userId },
      body: { pin: "0071" },
    },
    lockResponse,
  );
  assert.equal(lockResponse.statusCode, 200);
  assert.equal(note.isLocked, true);
  assert.equal(note.isPublic, false);
  assert.equal(note.shareToken, undefined);
  assert.equal(lockResponse.body.note.content, "");
  assert.equal("pinHash" in lockResponse.body.note, false);

  Note.find = () => ({
    sort: async () => [note],
  });
  const listResponse = makeResponse();
  await getNotes(
    { user: { uid: note.userId } },
    listResponse,
  );
  assert.equal(listResponse.body.notes[0].content, "");
});

test("fifth incorrect PIN blocks attempts and valid unlock grants protected access", async (t) => {
  const originalFindOne = Note.findOne;
  const originalFindOneAndUpdate = Note.findOneAndUpdate;
  const note = {
    _id: "locked-note-id",
    userId: "owner-uid",
    title: "Secret",
    content: "protected body",
    isLocked: true,
    pinHash: await bcrypt.hash("1234", 4),
    pinFailedAttempts: 0,
    async save() {},
    toObject() {
      const { save, ...plainNote } = this;
      return { ...plainNote };
    },
  };

  t.after(() => {
    Note.findOne = originalFindOne;
    Note.findOneAndUpdate = originalFindOneAndUpdate;
  });

  Note.findOne = () => ({
    select: async () => note,
  });
  Note.findOneAndUpdate = async (filter, update) => {
    if (filter.pinFailedAttempts !== note.pinFailedAttempts) {
      return null;
    }

    if (update.$inc?.pinFailedAttempts) {
      note.pinFailedAttempts += update.$inc.pinFailedAttempts;
    }
    if (update.$set) {
      Object.assign(note, update.$set);
    }
    return note;
  };

  const request = (pin, uid = "owner-uid") => ({
    params: { id: note._id },
    user: { uid },
    body: { pin },
  });
  const response = () => ({
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  });

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const res = response();
    await unlockNote(request("9999"), res);
    assert.equal(res.statusCode, attempt === 5 ? 429 : 401);
  }
  assert.ok(note.pinBlockedUntil.getTime() > Date.now());
  assert.ok(note.pinBlockedUntil.getTime() <= Date.now() + 60_000);

  const blockedResponse = response();
  await unlockNote(request("1234"), blockedResponse);
  assert.equal(blockedResponse.statusCode, 429);

  note.pinBlockedUntil = new Date(Date.now() - 1);
  const firstRetryResponse = response();
  await unlockNote(request("9999"), firstRetryResponse);
  assert.equal(firstRetryResponse.statusCode, 401);
  assert.equal(note.pinFailedAttempts, 1);

  for (let attempt = 2; attempt <= 5; attempt += 1) {
    const res = response();
    await unlockNote(request("9999"), res);
    assert.equal(res.statusCode, attempt === 5 ? 429 : 401);
  }

  note.pinBlockedUntil = new Date(Date.now() - 1);
  const unlockedResponse = response();
  await unlockNote(request("1234"), unlockedResponse);
  assert.equal(unlockedResponse.statusCode, 200);
  assert.equal(unlockedResponse.body.note.content, "protected body");
  assert.equal("pinHash" in unlockedResponse.body.note, false);
  assert.equal(typeof unlockedResponse.body.unlockToken, "string");

  const grant = createUnlockGrant();
  note.unlockTokenHash = grant.tokenHash;
  note.unlockTokenUserId = "owner-uid";
  note.unlockTokenExpiresAt = grant.expiresAt;
  Note.findOne = () => ({
    select: async () => note,
  });

  const runMiddleware = async (token, uid) => {
    let statusCode = 200;
    let passed = false;
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json() {
        return this;
      },
    };
    await requireNoteUnlock(
      {
        params: { id: note._id },
        user: { uid },
        get: () => token,
      },
      res,
      () => {
        passed = true;
      },
    );
    return { statusCode, passed };
  };

  assert.deepEqual(await runMiddleware(undefined, "owner-uid"), {
    statusCode: 423,
    passed: false,
  });
  assert.deepEqual(await runMiddleware(grant.token, "different-uid"), {
    statusCode: 423,
    passed: false,
  });
  note.unlockTokenExpiresAt = new Date(Date.now() - 1);
  assert.deepEqual(await runMiddleware(grant.token, "owner-uid"), {
    statusCode: 423,
    passed: false,
  });
  note.unlockTokenExpiresAt = grant.expiresAt;
  assert.deepEqual(await runMiddleware(grant.token, "owner-uid"), {
    statusCode: 200,
    passed: true,
  });
});
