import api from "./client.js";

export const reportsAPI = {
  get: () => api.get("/reports"),
};
