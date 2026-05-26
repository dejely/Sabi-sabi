import { apiRequest } from "./api.js";

export const moderationService = {
  getQueue: () => apiRequest("/moderation/queue"),
  updateStatus: (type, id, status) => apiRequest(`/moderation/${type}/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  }),
};
