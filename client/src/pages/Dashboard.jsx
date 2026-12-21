import { useEffect, useRef, useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import NoteCard from "../components/NoteCard";
import NoteEditor from "../components/NoteEditor";

import {
  fetchNotes,
  createNote,
  updateNote,
  deleteNote,
} from "../services/noteService";

function Dashboard({ user }) {
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingNoteIds, setDeletingNoteIds] = useState([]);
  const [actionError, setActionError] = useState("");
  const saveInProgress = useRef(false);
  const deleteInProgress = useRef(new Set());

  // Fetch notes from MongoDB
  useEffect(() => {
    const loadNotes = async () => {
      try {
        setIsLoading(true);
        setError("");

        const savedNotes = await fetchNotes(user);
        setNotes(savedNotes);
      } catch (error) {
        console.error("Error fetching notes:", error);
        setError(error.message || "Unable to load your notes.");
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      loadNotes();
    }
  }, [user]);

  const openCreateNote = () => {
    setEditingNote(null);
    setActionError("");
    setIsEditorOpen(true);
  };

  const openEditNote = (note) => {
    setEditingNote(note);
    setActionError("");
    setIsEditorOpen(true);
  };

  // Create or update a note
  const handleSaveNote = async (noteData) => {
    if (saveInProgress.current) {
      return;
    }

    saveInProgress.current = true;
    setIsSaving(true);
    setActionError("");

    try {
      if (editingNote) {
        const updatedNote = await updateNote(user, editingNote._id, noteData);
        setNotes((previousNotes) =>
          previousNotes
            .map((note) =>
              note._id === updatedNote._id ? updatedNote : note,
            )
            .sort(
              (first, second) =>
                new Date(second.updatedAt).getTime() -
                new Date(first.updatedAt).getTime(),
            ),
        );
      } else {
        const newNote = await createNote(user, noteData);
        setNotes((previousNotes) => [newNote, ...previousNotes]);
      }

      setEditingNote(null);
      setIsEditorOpen(false);
      setError("");
    } catch (error) {
      console.error(
        editingNote ? "Error updating note:" : "Error creating note:",
        error,
      );
      throw error;
    } finally {
      saveInProgress.current = false;
      setIsSaving(false);
    }
  };

  const handleDeleteNote = async (note) => {
    if (deleteInProgress.current.has(note._id)) {
      return;
    }

    const confirmed = window.confirm(
      `Permanently delete "${note.title}"? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    deleteInProgress.current.add(note._id);
    setDeletingNoteIds((currentIds) => [...currentIds, note._id]);
    setActionError("");

    try {
      await deleteNote(user, note._id);
      setNotes((previousNotes) =>
        previousNotes.filter((existingNote) => existingNote._id !== note._id),
      );
      setError("");
    } catch (error) {
      console.error("Error deleting note:", error);
      setActionError(error.message || "Failed to delete note.");
    } finally {
      deleteInProgress.current.delete(note._id);
      setDeletingNoteIds((currentIds) =>
        currentIds.filter((noteId) => noteId !== note._id),
      );
    }
  };

  // Format note date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="app-container">

      <Sidebar
        user={user}
        onCreateNote={openCreateNote}
      />

      <main className="main-content">

        <Header
          onCreateNote={openCreateNote}
        />

        <section className="dashboard-welcome">
          <div>
            <h2>Welcome back! 👋</h2>
            <p>Your thoughts, all in one place.</p>
          </div>

          <div className="notes-count">
            <span>{notes.length}</span>
            <p>Total Notes</p>
          </div>
        </section>

        <section className="notes-section">

          <div className="section-heading">
            <div>
              <h2>Your Notes</h2>
              <p>Pick up where you left off.</p>
            </div>
          </div>

          {actionError && (
            <p className="notes-action-error" role="alert">
              {actionError}
            </p>
          )}

          <div className="notes-grid">

            {isLoading ? (
              <p>Loading your notes...</p>
            ) : error ? (
              <p>{error}</p>
            ) : notes.length === 0 ? (
              <p>You haven't created any notes yet.</p>
            ) : (
              notes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  date={formatDate(note.updatedAt)}
                  isFavourite={false}
                  onEdit={openEditNote}
                  onDelete={handleDeleteNote}
                  isDeleting={deletingNoteIds.includes(note._id)}
                />
              ))
            )}

          </div>

        </section>

      </main>

      {isEditorOpen && (
        <NoteEditor
          note={editingNote}
          onSave={handleSaveNote}
          onClose={() => {
            setIsEditorOpen(false);
            setEditingNote(null);
          }}
          isSaving={isSaving}
        />
      )}

    </div>
  );
}

export default Dashboard;