import { apiRequest } from "./api.js";

export const userService = {
  getDashboard: () => apiRequest("/users/me/dashboard"),
};
