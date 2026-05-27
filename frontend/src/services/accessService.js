import { apiRequest } from "./api.js";

export const accessService = {
  getBoardAccess: (boardId) => apiRequest(`/boards/${boardId}/access`),
  grantAccess: (boardId, data) => apiRequest(`/boards/${boardId}/access`, { method: "POST", body: JSON.stringify(data) }),
  updateAccess: (id, data) => apiRequest(`/access/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  removeAccess: (id) => apiRequest(`/access/${id}`, { method: "DELETE" }),
};
