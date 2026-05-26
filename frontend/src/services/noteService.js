import { apiRequest } from "./api.js";

export const noteService = {
  getPublicNotes: () => apiRequest("/notes/public"),
  getMyNotes: () => apiRequest("/notes/me"),
  getBoardNotes: (boardId) => apiRequest(`/boards/${boardId}/notes`),
  getNote: (id) => apiRequest(`/notes/${id}`),
  createNote: (boardId, data) => apiRequest(`/boards/${boardId}/notes`, { method: "POST", body: JSON.stringify(data) }),
  updateNote: (id, data) => apiRequest(`/notes/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteNote: (id) => apiRequest(`/notes/${id}`, { method: "DELETE" }),
};
