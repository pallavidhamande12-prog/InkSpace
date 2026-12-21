import { useState } from "react";
import { Star, MoreVertical, FileText, Pencil, Trash2 } from "lucide-react";

function NoteCard({ note, date, isFavourite, onEdit, onDelete, isDeleting }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="note-card">

      <div className="note-card-header">
        <div className="note-icon">
          <FileText size={20} />
        </div>

        <div className="note-menu">
          <button
            className="note-menu-button"
            type="button"
            aria-label={`Actions for ${note.title}`}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
            disabled={isDeleting}
          >
          <MoreVertical size={19} />
          </button>

          {isMenuOpen && (
            <div className="note-menu-list" role="menu">
              <button
                className="note-menu-item"
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsMenuOpen(false);
                  onEdit(note);
                }}
              >
                <Pencil size={15} />
                Edit
              </button>
              <button
                className="note-menu-item note-menu-delete"
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsMenuOpen(false);
                  onDelete(note);
                }}
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="note-card-content">
        <h3>{note.title}</h3>
        <p>{note.content}</p>
      </div>

      <div className="note-card-footer">
        <span>{date}</span>
        {isDeleting && (
          <span className="note-operation-status" role="status">
            Deleting...
          </span>
        )}

        <button className="favourite-button">
          <Star
            size={18}
            fill={isFavourite ? "currentColor" : "none"}
          />
        </button>
      </div>

    </div>
  );
}

export default NoteCard;