import { apiRequest, buildQuery } from "./api.js";

export const searchService = {
  search: (params) => apiRequest(`/search${buildQuery(params)}`),
};
