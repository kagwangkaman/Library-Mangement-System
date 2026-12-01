import { create } from "zustand";
import { messagesAPI } from "../api";

export const useMessageStore = create((set) => ({
  messages: [],
  sending: false,

  send: async (data) => {
    set({ sending: true });
    try {
      await messagesAPI.send(data);
      set((s) => ({
        messages: [
          { id: Date.now(), ...data, sentAt: new Date().toISOString(), read: false },
          ...s.messages,
        ],
        sending: false,
      }));
      return { ok: true };
    } catch (err) {
      set({ sending: false });
      return { ok: false, message: err.response?.data?.message || "Failed to send message." };
    }
  },
}));
