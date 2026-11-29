import { create } from "zustand";

// Empty until the borrow flow exists. Later the server will supply these
// (e.g. "Your request for Clean Code was approved").
export const useNotificationStore = create((set) => ({
  items: [], // { id, message, time, read }

  add: (message) =>
    set((s) => ({
      items: [
        { id: Date.now(), message, time: new Date().toISOString(), read: false },
        ...s.items,
      ],
    })),

  markAllRead: () =>
    set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })),

  clear: () => set({ items: [] }),
}));