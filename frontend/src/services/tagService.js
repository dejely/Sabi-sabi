import { apiRequest } from "./api.js";

export const tagService = {
  getTags: () => apiRequest("/tags"),
  createTag: (data) => apiRequest("/tags", { method: "POST", body: JSON.stringify(data) }),
  attachTags: (boardId, tags) => apiRequest(`/boards/${boardId}/tags`, { method: "POST", body: JSON.stringify({ tags }) }),
};
