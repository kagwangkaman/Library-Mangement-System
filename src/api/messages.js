import api from "./client.js";

export const messagesAPI = {
  send: (data) => api.post("/messages", data),
};
