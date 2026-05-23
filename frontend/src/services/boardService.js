import { apiRequest } from "./api.js";

export const boardService = {
  getPublicBoards: () => apiRequest("/boards/public"),
  getMyBoards: () => apiRequest("/boards/me"),
  getBoard: (id) => apiRequest(`/boards/${id}`),
  createBoard: (data) => apiRequest("/boards", { method: "POST", body: JSON.stringify(data) }),
  updateBoard: (id, data) => apiRequest(`/boards/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteBoard: (id) => apiRequest(`/boards/${id}`, { method: "DELETE" }),
};
