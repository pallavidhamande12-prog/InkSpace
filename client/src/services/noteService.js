const API_URL = "http://localhost:5000/api/notes";

// Get authentication token
const getAuthHeaders = async (user, unlockToken) => {
  const token = await user.getIdToken();

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
  if (unlockToken) {
    headers["X-Note-Unlock"] = unlockToken;
  }
  return headers;
};

// Fetch all notes
export const fetchNotes = async (user) => {
  const headers = await getAuthHeaders(user);

  const response = await fetch(API_URL, {
    method: "GET",
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch notes.");
  }

  return data.notes;
};

// Create a new note
export const createNote = async (user, noteData) => {
  const headers = await getAuthHeaders(user);

  const response = await fetch(API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(noteData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create note.");
  }

  return data.note;
};

// Update an existing note
export const fetchNote = async (user, noteId, unlockToken) => {
  const headers = await getAuthHeaders(user, unlockToken);

  const response = await fetch(`${API_URL}/${noteId}`, {
    method: "GET",
    headers,
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch note.");
  }

  return data.note;
};

export const updateNote = async (user, noteId, noteData, unlockToken) => {
  const headers = await getAuthHeaders(user, unlockToken);

  const response = await fetch(`${API_URL}/${noteId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(noteData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update note.");
  }

  return data.note;
};

// Update a note's favorite status
export const updateNoteFavorite = async (user, noteId, isFavourite, unlockToken) => {
  const headers = await getAuthHeaders(user, unlockToken);

  const response = await fetch(`${API_URL}/${noteId}/favorite`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ isFavourite }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update favorite status.");
  }

  return data.note;
};

export const lockNote = async (user, noteId, pin) => {
  const headers = await getAuthHeaders(user);
  const response = await fetch(`${API_URL}/${noteId}/lock`, {
    method: "POST",
    headers,
    body: JSON.stringify({ pin }),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to lock note.");
  }

  return data.note;
};

export const unlockNote = async (user, noteId, pin) => {
  const headers = await getAuthHeaders(user);
  const response = await fetch(`${API_URL}/${noteId}/unlock`, {
    method: "POST",
    headers,
    body: JSON.stringify({ pin }),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to unlock note.");
  }

  return data;
};

export const relockNote = async (user, noteId, unlockToken) => {
  const headers = await getAuthHeaders(user, unlockToken);
  const response = await fetch(`${API_URL}/${noteId}/lock-again`, {
    method: "POST",
    headers,
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to lock note again.");
  }

  return data.note;
};

export const removeNoteLock = async (user, noteId, pin) => {
  const headers = await getAuthHeaders(user);
  const response = await fetch(`${API_URL}/${noteId}/lock`, {
    method: "DELETE",
    headers,
    body: JSON.stringify({ pin }),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to remove note protection.");
  }

  return data.note;
};

// Enable or disable public sharing for a note
export const updateNoteSharing = async (user, noteId, isPublic) => {
  const headers = await getAuthHeaders(user);

  const response = await fetch(`${API_URL}/${noteId}/sharing`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ isPublic }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update note sharing.");
  }

  return data.note;
};

// Fetch a public note without requiring authentication
export const fetchPublicNote = async (shareToken) => {
  const response = await fetch(
    `${API_URL}/public/${encodeURIComponent(shareToken)}`,
  );
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "This shared note is unavailable.");
  }

  return data.note;
};

// Delete a note
export const deleteNote = async (user, noteId) => {
  const headers = await getAuthHeaders(user);

  const response = await fetch(`${API_URL}/${noteId}`, {
    method: "DELETE",
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete note.");
  }

  return data;
};