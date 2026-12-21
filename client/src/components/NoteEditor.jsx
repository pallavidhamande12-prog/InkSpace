import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./NoteEditor.css";

function NoteEditor({ note, onSave, onClose, onRelock, isSaving }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [saveError, setSaveError] = useState("");
  const [activeView, setActiveView] = useState("edit");
  const isEditing = Boolean(note);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setSaveError("Please enter a note title.");
      return;
    }

    setSaveError("");

    try {
      await onSave({
        title: title.trim(),
        content,
      });
    } catch (error) {
      setSaveError(error.message || "Failed to save note.");
    }
  };

  return (
    <div className="editor-overlay">
      <div className="note-editor" aria-busy={isSaving}>

        <div className="editor-header">
          <h2>{isEditing ? "Edit Note" : "Create New Note"}</h2>

          {note?.isLocked && (
            <button
              type="button"
              className="editor-lock-again-button"
              onClick={onRelock}
              disabled={isSaving}
            >
              Lock Again
            </button>
          )}

          <button
            type="button"
            className="editor-close-button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close note editor"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            className="editor-title-input"
            placeholder="Give your note a title..."
            value={title}
            disabled={isSaving}
            onChange={(event) => {
              setTitle(event.target.value);
              setSaveError("");
            }}
          />

          <div className="editor-view-controls" role="group" aria-label="Note content view">
            <button
              type="button"
              className={`editor-view-button${activeView === "edit" ? " is-active" : ""}`}
              aria-pressed={activeView === "edit"}
              onClick={() => setActiveView("edit")}
            >
              Edit
            </button>
            <button
              type="button"
              className={`editor-view-button${activeView === "preview" ? " is-active" : ""}`}
              aria-pressed={activeView === "preview"}
              onClick={() => setActiveView("preview")}
            >
              Preview
            </button>
          </div>

          <div className="editor-workspace">
            <section
              className={`editor-pane editor-pane-edit${activeView !== "edit" ? " editor-pane-mobile-hidden" : ""}`}
              aria-label="Note content editor"
            >
              <h3 className="editor-pane-title">Write plain text or Markdown</h3>
              <textarea
                className="editor-content-input"
                placeholder="Write freely, with or without Markdown..."
                value={content}
                disabled={isSaving}
                onChange={(event) => {
                  setContent(event.target.value);
                  setSaveError("");
                }}
                rows={10}
                aria-label="Note content; Markdown formatting is optional"
              />
            </section>

            <section
              className={`editor-pane editor-pane-preview${activeView !== "preview" ? " editor-pane-mobile-hidden" : ""}`}
              aria-label="Markdown preview"
            >
              <h3 className="editor-pane-title">Preview</h3>
              <div className="editor-preview">
                {content.trim() ? (
                  <ReactMarkdown>{content}</ReactMarkdown>
                ) : (
                  <p className="editor-preview-empty">Your formatted note will appear here.</p>
                )}
              </div>
            </section>
          </div>

          {saveError && (
            <p className="editor-error" role="alert">
              {saveError}
            </p>
          )}

          <div className="editor-actions">

            <button
              type="button"
              className="editor-cancel-button"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="editor-save-button"
              disabled={isSaving}
            >
              {isSaving
                ? isEditing
                  ? "Saving Changes..."
                  : "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Save Note"}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}

export default NoteEditor;