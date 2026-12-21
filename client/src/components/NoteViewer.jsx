import ReactMarkdown from "react-markdown";
import "./NoteViewer.css";

function NoteViewer({ note, onClose, onEdit, onRelock }) {
  return (
    <div className="note-viewer-overlay">
      <section
        className="note-viewer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-viewer-title"
      >
        <header className="note-viewer-header">
          <h2 id="note-viewer-title">{note.title}</h2>
          <button
            type="button"
            className="note-viewer-close"
            onClick={onClose}
            aria-label="Close note"
          >
            ×
          </button>
        </header>

        <div className="note-viewer-content">
          {note.content.trim() ? (
            <ReactMarkdown>{note.content}</ReactMarkdown>
          ) : (
            <p className="note-viewer-empty">This note has no content yet.</p>
          )}
        </div>

        <footer className="note-viewer-actions">
          {note.isLocked && (
            <button
              type="button"
              className="note-viewer-cancel-button"
              onClick={onRelock}
            >
              Lock Again
            </button>
          )}
          <button
            type="button"
            className="note-viewer-cancel-button"
            onClick={onClose}
          >
            Close
          </button>
          <button
            type="button"
            className="note-viewer-edit-button"
            onClick={onEdit}
          >
            Edit
          </button>
        </footer>
      </section>
    </div>
  );
}

export default NoteViewer;
