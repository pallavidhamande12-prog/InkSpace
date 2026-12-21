import { useState } from "react";
import "./NoteLockDialog.css";

function NoteLockDialog({
  note,
  mode,
  isSaving,
  onLock,
  onUnlock,
  onRemoveLock,
  onRelock,
  onClose,
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const intent = event.nativeEvent.submitter?.value;

    if (mode !== "relock" && !/^\d{4}$/.test(pin)) {
      setError("Enter a four-digit numeric PIN.");
      return;
    }

    setError("");
    try {
      if (mode === "set") {
        await onLock(pin);
      } else if (intent === "remove") {
        await onRemoveLock(pin);
      } else if (mode === "relock") {
        await onRelock();
      } else {
        await onUnlock(pin);
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to update note protection.");
    }
  };

  const title =
    mode === "set"
      ? "Lock Note"
      : mode === "relock"
        ? "Lock Note Again"
        : "Unlock Note";

  return (
    <div className="note-lock-overlay">
      <section
        className="note-lock-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-lock-title"
      >
        <header className="note-lock-header">
          <h2 id="note-lock-title">{title}</h2>
          <button
            type="button"
            className="note-lock-close"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close PIN dialog"
          >
            ×
          </button>
        </header>

        <p className="note-lock-note-title">{note.title}</p>
        <p className="note-lock-description">
          {mode === "set"
            ? "Choose a four-digit PIN. Your note will become private and any public link will stop working. If you forget the PIN, signing in cannot recover the content; you can only delete the note."
            : mode === "relock"
              ? "The note content will be hidden again until its PIN is entered."
              : "Enter this note's four-digit PIN to continue. Five incorrect attempts temporarily block PIN checks for one minute."}
        </p>

        <form onSubmit={handleSubmit}>
          {mode !== "relock" && (
            <label className="note-lock-pin-label" htmlFor="note-lock-pin">
              Four-digit PIN
              <input
                id="note-lock-pin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                pattern="[0-9]{4}"
                maxLength={4}
                value={pin}
                onChange={(event) => {
                  setPin(event.target.value.replace(/\D/g, "").slice(0, 4));
                  setError("");
                }}
                disabled={isSaving}
                autoFocus
              />
            </label>
          )}

          {error && (
            <p className="note-lock-error" role="alert">
              {error}
            </p>
          )}

          <footer className="note-lock-actions">
            <button
              type="button"
              className="note-lock-cancel"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            {mode === "unlock" && (
              <button
                type="submit"
                className="note-lock-remove"
                name="intent"
                value="remove"
                disabled={isSaving}
              >
                {isSaving ? "Checking..." : "Remove Lock"}
              </button>
            )}
            <button
              type="submit"
              className="note-lock-submit"
              name="intent"
              value="unlock"
              disabled={isSaving}
            >
              {isSaving
                ? "Please wait..."
                : mode === "set"
                  ? "Lock Note"
                  : mode === "relock"
                    ? "Lock Again"
                    : "Unlock"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default NoteLockDialog;
