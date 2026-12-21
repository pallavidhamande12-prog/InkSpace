import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { fetchPublicNote } from "../services/noteService";
import "./PublicNotePage.css";

function PublicNotePage({ shareToken }) {
  const [note, setNote] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;

    const loadNote = async () => {
      try {
        setIsLoading(true);
        setError("");
        const sharedNote = await fetchPublicNote(shareToken);
        if (isCurrent) {
          setNote(sharedNote);
        }
      } catch (loadError) {
        if (isCurrent) {
          setError(loadError.message || "This shared note is unavailable.");
          setNote(null);
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    loadNote();

    return () => {
      isCurrent = false;
    };
  }, [shareToken]);

  return (
    <main className="public-note-page">
      <article className="public-note-card">
        <header className="public-note-header">
          <p className="public-note-brand">InkSpace</p>
          {note && <h1>{note.title}</h1>}
        </header>

        <div className="public-note-body" aria-live="polite">
          {isLoading ? (
            <p className="public-note-status">Loading shared note...</p>
          ) : error ? (
            <p className="public-note-error" role="alert">
              {error}
            </p>
          ) : note ? (
            note.content.trim() ? (
              <ReactMarkdown>{note.content}</ReactMarkdown>
            ) : (
              <p className="public-note-status">This note has no content.</p>
            )
          ) : null}
        </div>

        <footer className="public-note-footer">Shared with InkSpace</footer>
      </article>
    </main>
  );
}

export default PublicNotePage;
