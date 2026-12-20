import { Star, MoreVertical, FileText } from "lucide-react";

function NoteCard({ title, content, date, isFavourite }) {
  return (
    <div className="note-card">

      <div className="note-card-header">
        <div className="note-icon">
          <FileText size={20} />
        </div>

        <button className="note-menu-button">
          <MoreVertical size={19} />
        </button>
      </div>

      <div className="note-card-content">
        <h3>{title}</h3>
        <p>{content}</p>
      </div>

      <div className="note-card-footer">
        <span>{date}</span>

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