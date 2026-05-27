import { apiRequest, buildQuery } from "./api.js";

export const messageService = {
  getMessages: (params) => apiRequest(`/messages${buildQuery(params)}`),
  createMessage: (data) => apiRequest("/messages", { method: "POST", body: JSON.stringify(data) }),
  updateMessage: (id, data) => apiRequest(`/messages/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteMessage: (id) => apiRequest(`/messages/${id}`, { method: "DELETE" }),
};
