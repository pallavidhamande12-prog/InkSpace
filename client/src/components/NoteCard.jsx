import { useState } from "react";
import {
  Star,
  MoreVertical,
  FileText,
  Eye,
  Pencil,
  Share2,
  Trash2,
  LockKeyhole,
} from "lucide-react";

function NoteCard({
  note,
  date,
  isFavourite,
  isUnlocked,
  onView,
  onEdit,
  onShare,
  onManageLock,
  onRelock,
  onDelete,
  onToggleFavourite,
  isFavouriteUpdating,
  isDeleting,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className={`note-card${note.isLocked ? " is-locked" : ""}`}>

      <div className="note-card-header">
        <div className="note-icon">
          {note.isLocked ? <LockKeyhole size={19} /> : <FileText size={20} />}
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
                  onShare(note);
                }}
                disabled={note.isLocked}
              >
                <Share2 size={15} />
                Share
              </button>
              <button
                className="note-menu-item"
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsMenuOpen(false);
                  if (note.isLocked && isUnlocked) {
                    onRelock(note);
                  } else {
                    onManageLock(note);
                  }
                }}
              >
                <LockKeyhole size={15} />
                {note.isLocked
                  ? isUnlocked
                    ? "Lock Again"
                    : "Unlock / Remove Lock"
                  : "Lock Note"}
              </button>
              <button
                className="note-menu-item"
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsMenuOpen(false);
                  onView(note);
                }}
              >
                <Eye size={15} />
                View
              </button>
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
        <h3>
          {note.title} {note.isLocked && <LockKeyhole className="note-lock-indicator" size={14} aria-label="Locked" />}
        </h3>
        <p>
          {note.isLocked && !isUnlocked
            ? "Locked note — enter its PIN to view the content."
            : note.content}
        </p>
      </div>

      <div className="note-card-footer">
        <span>{date}</span>
        {isDeleting && (
          <span className="note-operation-status" role="status">
            Deleting...
          </span>
        )}

        <button
          className={`favourite-button${isFavourite ? " is-favourite" : ""}`}
          type="button"
          aria-label={`${isFavourite ? "Remove" : "Add"} ${note.title} ${isFavourite ? "from" : "to"} favorites`}
          aria-pressed={isFavourite}
          onClick={() => onToggleFavourite(note)}
          disabled={isDeleting || isFavouriteUpdating}
        >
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