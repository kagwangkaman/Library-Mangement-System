import api from "./client.js";

export const loansAPI = {
  list: (params) => api.get("/loans", { params }),
  create: (data) => api.post("/loans", data),
  update: (id, data) => api.patch(`/loans/${id}`, data),
  return: (id) => api.patch(`/loans/${id}/return`),
};
