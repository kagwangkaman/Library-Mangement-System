import api from "./client.js";

export const usersAPI = {
  list: () => api.get("/users"),
  updateRole: (id, role) => api.patch(`/users/${id}`, { role }),
  updateProfileMe: (data) => api.patch("/users/me", data),
  changePasswordMe: (data) => api.patch("/users/me/password", data),
};
