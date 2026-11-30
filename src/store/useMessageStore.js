import { create } from "zustand";
import { persist } from "zustand/middleware";

// TEMPORARY: messages live in the browser. Later: POST /messages
export const useMessageStore = create(
  persist(
    (set) => ({
      messages: [], // { id, name, email, subject, message, sentAt, read }
      send: (data) =>
        set((s) => ({
          messages: [
            { id: Date.now(), ...data, sentAt: new Date().toISOString(), read: false },
            ...s.messages,
          ],
        })),
    }),
    { name: "library-messages" }
  )
);