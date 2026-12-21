const API_URL = "http://localhost:5000/api/notes";

// Get authentication token
const getAuthHeaders = async (user) => {
  const token = await user.getIdToken();

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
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
export const updateNote = async (user, noteId, noteData) => {
  const headers = await getAuthHeaders(user);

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