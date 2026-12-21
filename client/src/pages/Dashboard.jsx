import { useCallback, useEffect, useRef, useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import NoteCard from "../components/NoteCard";
import NoteEditor from "../components/NoteEditor";
import NoteViewer from "../components/NoteViewer";
import NoteSharingDialog from "../components/NoteSharingDialog";
import NoteLockDialog from "../components/NoteLockDialog";

import {
  fetchNotes,
  fetchNote,
  createNote,
  updateNote,
  updateNoteFavorite,
  updateNoteSharing,
  lockNote,
  unlockNote,
  relockNote,
  removeNoteLock,
  deleteNote,
} from "../services/noteService";

function Dashboard({ user }) {
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [viewingNote, setViewingNote] = useState(null);
  const [sharingNote, setSharingNote] = useState(null);
  const [lockDialog, setLockDialog] = useState(null);
  const [unlockGrants, setUnlockGrants] = useState({});
  const [activeSection, setActiveSection] = useState("all");
  const [isSaving, setIsSaving] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [deletingNoteIds, setDeletingNoteIds] = useState([]);
  const [updatingFavoriteIds, setUpdatingFavoriteIds] = useState([]);
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [isUpdatingLock, setIsUpdatingLock] = useState(false);
  const saveInProgress = useRef(false);
  const deleteInProgress = useRef(new Set());
  const favoriteInProgress = useRef(new Set());

  const expireUnlockGrant = useCallback((noteId) => {
    setUnlockGrants((current) => {
      if (!current[noteId] || current[noteId].expiresAt > Date.now()) {
        return current;
      }
      const next = { ...current };
      delete next[noteId];
      return next;
    });
    setNotes((current) =>
      current.map((note) =>
        note._id === noteId && note.isLocked
          ? { ...note, content: "" }
          : note,
      ),
    );
    setViewingNote((current) => (current?._id === noteId ? null : current));
    setEditingNote((current) => (current?._id === noteId ? null : current));
    setIsEditorOpen((current) =>
      editingNote?._id === noteId ? false : current,
    );
    setActionNotice("PIN access expired. Enter the PIN again to view this note.");
  }, [editingNote]);

  useEffect(() => {
    const expireDueGrants = () => {
      Object.entries(unlockGrants).forEach(([noteId, grant]) => {
        if (grant.expiresAt <= Date.now()) {
          expireUnlockGrant(noteId);
        }
      });
    };

    const timers = Object.entries(unlockGrants).map(([noteId, grant]) =>
      window.setTimeout(
        () => expireUnlockGrant(noteId),
        Math.max(0, grant.expiresAt - Date.now()),
      ),
    );
    document.addEventListener("visibilitychange", expireDueGrants);
    return () => {
      timers.forEach(window.clearTimeout);
      document.removeEventListener("visibilitychange", expireDueGrants);
    };
  }, [unlockGrants, editingNote, expireUnlockGrant]);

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

  const replaceNote = (updatedNote) => {
    setNotes((previousNotes) =>
      previousNotes
        .map((note) => (note._id === updatedNote._id ? updatedNote : note))
        .sort(
          (first, second) =>
            new Date(second.updatedAt).getTime() -
            new Date(first.updatedAt).getTime(),
        ),
    );
  };

  const openNoteAfterUnlock = (note, action) => {
    if (action === "view") {
      setEditingNote(null);
      setViewingNote(note);
    } else if (action === "edit") {
      setViewingNote(null);
      setEditingNote(note);
      setIsEditorOpen(true);
    }
  };

  const openNote = async (note, action) => {
    if (!note.isLocked) {
      openNoteAfterUnlock(note, action);
      return;
    }

    const grant = unlockGrants[note._id];
    if (!grant || grant.expiresAt <= Date.now()) {
      if (grant) {
        expireUnlockGrant(note._id);
      }
      setLockDialog({ note, mode: "unlock", action });
      return;
    }

    try {
      const unlockedNote = await fetchNote(user, note._id, grant.token);
      replaceNote(unlockedNote);
      openNoteAfterUnlock(unlockedNote, action);
    } catch (requestError) {
      if (requestError.message.includes("Unlock")) {
        setUnlockGrants((current) => {
          const next = { ...current };
          delete next[note._id];
          return next;
        });
        setLockDialog({ note, mode: "unlock", action });
      } else {
        setActionError(requestError.message || "Unable to open note.");
      }
    }
  };

  const handleUnlockNote = async (pin) => {
    const currentDialog = lockDialog;
    const result = await unlockNote(user, currentDialog.note._id, pin);
    const grant = {
      token: result.unlockToken,
      expiresAt: new Date(result.expiresAt).getTime(),
    };
    setUnlockGrants((current) => ({
      ...current,
      [result.note._id]: grant,
    }));
    replaceNote(result.note);
    setLockDialog(null);
    setActionNotice("Note unlocked. Access expires in 10 minutes.");
    openNoteAfterUnlock(result.note, currentDialog.action);
  };

  const handleLockNote = async (pin) => {
    const lockedNote = await lockNote(user, lockDialog.note._id, pin);
    replaceNote(lockedNote);
    setUnlockGrants((current) => {
      const next = { ...current };
      delete next[lockedNote._id];
      return next;
    });
    setLockDialog(null);
    setViewingNote(null);
    setIsEditorOpen(false);
    setEditingNote(null);
    setActionNotice("Note locked. Its public link has been disabled.");
  };

  const handleRemoveNoteLock = async (pin) => {
    const currentDialog = lockDialog;
    const unlockedNote = await removeNoteLock(
      user,
      currentDialog.note._id,
      pin,
    );
    replaceNote(unlockedNote);
    setUnlockGrants((current) => {
      const next = { ...current };
      delete next[unlockedNote._id];
      return next;
    });
    setLockDialog(null);
    setActionNotice("Note protection removed.");
    openNoteAfterUnlock(unlockedNote, currentDialog.action);
  };

  const handleRelockNote = async (note) => {
    const grant = unlockGrants[note._id];
    if (!grant || grant.expiresAt <= Date.now()) {
      expireUnlockGrant(note._id);
      setLockDialog({ note, mode: "unlock", action: "none" });
      return;
    }

    const lockedNote = await relockNote(user, note._id, grant.token);
    replaceNote(lockedNote);
    setUnlockGrants((current) => {
      const next = { ...current };
      delete next[note._id];
      return next;
    });
    setViewingNote(null);
    setIsEditorOpen(false);
    setEditingNote(null);
    setActionNotice("Note locked again.");
  };

  const runLockAction = async (operation, ...args) => {
    setIsUpdatingLock(true);
    try {
      return await operation(...args);
    } finally {
      setIsUpdatingLock(false);
    }
  };

  const openCreateNote = () => {
    setViewingNote(null);
    setEditingNote(null);
    setActionError("");
    setIsEditorOpen(true);
  };

  const openViewNote = (note) => {
    openNote(note, "view");
  };

  const openEditNote = (note) => {
    openNote(note, "edit");
  };

  const openSharingNote = (note) => {
    setSharingNote(note);
  };

  const handleManageLock = (note) => {
    setLockDialog({
      note,
      mode: note.isLocked ? "unlock" : "set",
      action: "none",
    });
  };

  const handleUpdateSharing = async (note, isPublic) => {
    setIsSharing(true);
    setActionError("");

    try {
      const updatedNote = await updateNoteSharing(user, note._id, isPublic);
      setNotes((previousNotes) =>
        previousNotes.map((existingNote) =>
          existingNote._id === updatedNote._id ? updatedNote : existingNote,
        ),
      );
      setSharingNote(updatedNote);
    } catch (error) {
      console.error("Error updating note sharing:", error);
      setActionError(error.message || "Failed to update note sharing.");
      throw error;
    } finally {
      setIsSharing(false);
    }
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
        const updatedNote = await updateNote(
          user,
          editingNote._id,
          noteData,
          unlockGrants[editingNote._id]?.token,
        );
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

  const handleToggleFavorite = async (note) => {
    if (favoriteInProgress.current.has(note._id)) {
      return;
    }

    const previousFavorite = Boolean(note.isFavourite);
    const nextFavorite = !previousFavorite;

    favoriteInProgress.current.add(note._id);
    setUpdatingFavoriteIds((currentIds) => [...currentIds, note._id]);
    setActionError("");
    setNotes((previousNotes) =>
      previousNotes.map((existingNote) =>
        existingNote._id === note._id
          ? { ...existingNote, isFavourite: nextFavorite }
          : existingNote,
      ),
    );

    try {
      const updatedNote = await updateNoteFavorite(
        user,
        note._id,
        nextFavorite,
      );
      setNotes((previousNotes) =>
        previousNotes.map((existingNote) =>
          existingNote._id === updatedNote._id
            ? {
                ...existingNote,
                ...updatedNote,
                content: existingNote.content,
              }
            : existingNote,
        ),
      );
    } catch (error) {
      console.error("Error updating favorite status:", error);
      setNotes((previousNotes) =>
        previousNotes.map((existingNote) =>
          existingNote._id === note._id
            ? { ...existingNote, isFavourite: previousFavorite }
            : existingNote,
        ),
      );
      setActionError(error.message || "Failed to update favorite status.");
    } finally {
      favoriteInProgress.current.delete(note._id);
      setUpdatingFavoriteIds((currentIds) =>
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

  const visibleNotes = (() => {
    if (activeSection === "shared") {
      return notes.filter((note) => note.isPublic);
    }

    if (activeSection === "favorites") {
      return notes.filter((note) => note.isFavourite);
    }

    if (activeSection === "recent") {
      return [...notes].sort((first, second) => {
        const firstTimestamp = new Date(first.updatedAt).getTime();
        const secondTimestamp = new Date(second.updatedAt).getTime();
        const safeFirstTimestamp = Number.isFinite(firstTimestamp)
          ? firstTimestamp
          : Number.NEGATIVE_INFINITY;
        const safeSecondTimestamp = Number.isFinite(secondTimestamp)
          ? secondTimestamp
          : Number.NEGATIVE_INFINITY;

        return safeSecondTimestamp - safeFirstTimestamp;
      });
    }

    return notes;
  })();

  const sectionTitle = {
    all: "Your Notes",
    favorites: "Favorites",
    recent: "Recently Edited",
    shared: "Publicly Shared",
  }[activeSection];

  return (
    <div className="app-container">

      <Sidebar
        user={user}
        onCreateNote={openCreateNote}
        activeSection={activeSection}
        onNavigate={setActiveSection}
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
              <h2>{sectionTitle}</h2>
              <p>
                {activeSection === "favorites"
                  ? "Your favorite notes in one place."
                  : activeSection === "recent"
                    ? "Notes you've updated recently."
                    : "Pick up where you left off."}
              </p>
            </div>
          </div>

          {actionError && (
            <p className="notes-action-error" role="alert">
              {actionError}
            </p>
          )}
          {actionNotice && (
            <p className="notes-action-notice" role="status">
              {actionNotice}
            </p>
          )}

          {sharingNote && (
            <NoteSharingDialog
              note={sharingNote}
              isSaving={isSharing}
              onToggleSharing={handleUpdateSharing}
              onClose={() => setSharingNote(null)}
            />
          )}

          <div className="notes-grid">

            {isLoading ? (
              <p>Loading your notes...</p>
            ) : error ? (
              <p>{error}</p>
            ) : visibleNotes.length === 0 ? (
              <p>
                {activeSection === "shared"
                  ? "You haven't shared any notes publicly yet."
                  : activeSection === "favorites"
                  ? "You haven't added any favorite notes yet."
                  : activeSection === "recent"
                    ? "You haven't edited any notes yet."
                    : "You haven't created any notes yet."}
              </p>
            ) : (
              visibleNotes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  date={formatDate(note.updatedAt)}
                  isFavourite={Boolean(note.isFavourite)}
                  isUnlocked={Boolean(
                    note.isLocked &&
                      unlockGrants[note._id],
                  )}
                  onView={openViewNote}
                  onEdit={openEditNote}
                  onShare={openSharingNote}
                  onManageLock={handleManageLock}
                  onRelock={handleRelockNote}
                  onDelete={handleDeleteNote}
                  onToggleFavourite={handleToggleFavorite}
                  isFavouriteUpdating={updatingFavoriteIds.includes(note._id)}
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
          onRelock={() => handleRelockNote(editingNote)}
          isSaving={isSaving}
        />
      )}

      {viewingNote && (
        <NoteViewer
          note={viewingNote}
          onClose={() => setViewingNote(null)}
          onEdit={() => openEditNote(viewingNote)}
          onRelock={() => handleRelockNote(viewingNote)}
        />
      )}

      {lockDialog && (
        <NoteLockDialog
          note={lockDialog.note}
          mode={lockDialog.mode}
          isSaving={isUpdatingLock}
          onLock={(pin) => runLockAction(handleLockNote, pin)}
          onUnlock={(pin) => runLockAction(handleUnlockNote, pin)}
          onRemoveLock={(pin) => runLockAction(handleRemoveNoteLock, pin)}
          onRelock={() =>
            runLockAction(handleRelockNote, lockDialog.note)
          }
          onClose={() => setLockDialog(null)}
        />
      )}

    </div>
  );
}

export default Dashboard;