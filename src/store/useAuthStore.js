import { create } from "zustand";
import { persist } from "zustand/middleware";

// TEMPORARY: accounts live in the browser until the MySQL server exists.
export const useAuthStore = create(
  persist(
    (set, get) => ({
      users: [
        { id: 0, name: "Admin", email: "admin@library.com", password: "admin123", role: "admin" },
      ],
      user: null, // the logged-in user

      register: ({ name, email, password }) => {
        const taken = get().users.some((u) => u.email.toLowerCase() === email.toLowerCase());
        if (taken) return { ok: false, message: "This email is already registered." };

        set((s) => ({
          users: [...s.users, { id: Date.now(), name, email, password, role: "member" }],
        }));
        return { ok: true };
      },

      login: (email, password) => {
        const found = get().users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        if (!found) return { ok: false, message: "Invalid email or password." };

        const { password: _pw, ...safeUser } = found; // never keep the password in `user`
        set({ user: safeUser });
        return { ok: true, user: safeUser };
      },

      logout: () => set({ user: null }),
    }),
    { name: "library-auth" }
  )
);