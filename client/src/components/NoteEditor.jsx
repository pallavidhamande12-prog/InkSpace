import { useState } from "react";
import "./NoteEditor.css";

function NoteEditor({ note, onSave, onClose, isSaving }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [saveError, setSaveError] = useState("");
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

          <textarea
            className="editor-content-input"
            placeholder="Start writing your thoughts..."
            value={content}
            disabled={isSaving}
            onChange={(event) => {
              setContent(event.target.value);
              setSaveError("");
            }}
            rows={10}
          />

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