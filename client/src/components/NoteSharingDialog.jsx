import { useState } from "react";
import "./NoteSharingDialog.css";

function NoteSharingDialog({ note, isSaving, onToggleSharing, onClose }) {
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const shareUrl =
    note.isPublic && note.shareToken
      ? `${window.location.origin}/shared/${note.shareToken}`
      : "";

  const handleToggleSharing = async () => {
    setError("");
    setFeedback("");

    try {
      await onToggleSharing(note, !note.isPublic);
    } catch (requestError) {
      setError(requestError.message || "Unable to update sharing.");
    }
  };

  const handleCopyLink = async () => {
    setError("");
    setFeedback("");

    try {
      await navigator.clipboard.writeText(shareUrl);
      setFeedback("Link copied.");
    } catch {
      setError("Copy isn't available here. Select and copy the link above.");
    }
  };

  return (
    <div className="sharing-dialog-overlay">
      <section
        className="sharing-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sharing-dialog-title"
      >
        <header className="sharing-dialog-header">
          <h2 id="sharing-dialog-title">Share note</h2>
          <button
            type="button"
            className="sharing-dialog-close"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close sharing dialog"
          >
            ×
          </button>
        </header>

        <p className="sharing-dialog-note-title">{note.title}</p>
        <p className="sharing-dialog-description">
          {note.isPublic
            ? "Anyone with the link can read this note."
            : "This note is private. Enable sharing to create a public link."}
        </p>

        {shareUrl && (
          <div className="sharing-link-field">
            <label htmlFor="public-note-link">Public link</label>
            <input
              id="public-note-link"
              type="url"
              value={shareUrl}
              readOnly
              onFocus={(event) => event.target.select()}
            />
            <button
              type="button"
              className="sharing-copy-button"
              onClick={handleCopyLink}
            >
              Copy Link
            </button>
          </div>
        )}

        {feedback && (
          <p className="sharing-feedback" role="status">
            {feedback}
          </p>
        )}
        {error && (
          <p className="sharing-error" role="alert">
            {error}
          </p>
        )}

        <footer className="sharing-dialog-actions">
          <button
            type="button"
            className="sharing-cancel-button"
            onClick={onClose}
            disabled={isSaving}
          >
            Close
          </button>
          <button
            type="button"
            className={`sharing-toggle-button${note.isPublic ? " is-enabled" : ""}`}
            onClick={handleToggleSharing}
            disabled={isSaving}
          >
            {isSaving
              ? "Saving..."
              : note.isPublic
                ? "Disable Sharing"
                : "Enable Sharing"}
          </button>
        </footer>
      </section>
    </div>
  );
}

export default NoteSharingDialog;
