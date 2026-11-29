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

      // Later: await api.put(`/users/${user.id}`, { name, email, phone })
      updateProfile: ({ name, email, phone }) => {
        const { user, users } = get();
        if (!user) return { ok: false, message: "You are not logged in." };

        const taken = users.some(
          (u) => u.id !== user.id && u.email.toLowerCase() === email.toLowerCase()
        );
        if (taken) return { ok: false, message: "This email is already used by another account." };

        set((s) => ({
          users: s.users.map((u) => (u.id === user.id ? { ...u, name, email, phone } : u)),
          user: { ...s.user, name, email, phone },
        }));
        return { ok: true };
      },

      // Later: await api.patch(`/users/${user.id}/password`, { current, next })
      changePassword: (current, next) => {
        const { user, users } = get();
        const record = users.find((u) => u.id === user?.id);
        if (!record || record.password !== current) {
          return { ok: false, message: "Current password is incorrect." };
        }

        set((s) => ({
          users: s.users.map((u) => (u.id === record.id ? { ...u, password: next } : u)),
        }));
        return { ok: true };
      },

      logout: () => set({ user: null }),
    }),
    { name: "library-auth" }
  )
);