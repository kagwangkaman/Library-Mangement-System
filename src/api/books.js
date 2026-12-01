import api from "./client.js";

export const booksAPI = {
  list: (params) => api.get("/books", { params }),
  create: (data) => api.post("/books", data),
  update: (id, data) => api.put(`/books/${id}`, data),
  remove: (id) => api.delete(`/books/${id}`),
};
