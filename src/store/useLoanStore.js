import { create } from "zustand";
import { persist } from "zustand/middleware";

export const LOAN_DAYS = 14; // how long a book can be kept
export const FINE_PER_DAY = 5; // pesos per overdue day, change as you like
const DAY = 86400000;

export function daysOverdue(loan, now = Date.now()) {
  if (loan.status !== "Borrowed" || !loan.dueDate) return 0;
  const days = Math.floor((now - new Date(loan.dueDate).getTime()) / DAY);
  return days > 0 ? days : 0;
}

// "Overdue" is worked out from the due date, so it is never stored.
export function displayStatus(loan) {
  return daysOverdue(loan) > 0 ? "Overdue" : loan.status;
}

// TEMPORARY: loans live in the browser until the MySQL server exists.
export const useLoanStore = create(
  persist(
    (set, get) => ({
      loans: [], // { id, userId, bookId, title, author, cover, status, requestedAt, borrowedAt, dueDate, returnedAt, fine }

      // Browse Books will call this. Later: await api.post("/loans", { bookId })
      requestBorrow: (book, userId) => {
        const active = get().loans.some(
          (l) =>
            l.userId === userId &&
            l.bookId === book.id &&
            ["Pending", "Borrowed"].includes(l.status)
        );
        if (active) return { ok: false, message: "You already have this book." };

        set((s) => ({
          loans: [
            {
              id: Date.now(),
              userId,
              bookId: book.id,
              title: book.title,
              author: book.author,
              cover: book.cover || "",
              status: "Pending",
              requestedAt: new Date().toISOString(),
              borrowedAt: null,
              dueDate: null,
              returnedAt: null,
              fine: 0,
            },
            ...s.loans,
          ],
        }));
        return { ok: true };
      },

      // Admin side will call these. Later: api.patch(`/loans/${id}`, { status })
      approve: (id) =>
        set((s) => ({
          loans: s.loans.map((l) =>
            l.id === id
              ? {
                  ...l,
                  status: "Borrowed",
                  borrowedAt: new Date().toISOString(),
                  dueDate: new Date(Date.now() + LOAN_DAYS * DAY).toISOString(),
                }
              : l
          ),
        })),

      reject: (id) =>
        set((s) => ({
          loans: s.loans.map((l) => (l.id === id ? { ...l, status: "Rejected" } : l)),
        })),

      // Later: await api.patch(`/loans/${id}/return`)
      returnBook: (id) => {
        const loan = get().loans.find((l) => l.id === id);
        if (!loan || loan.status !== "Borrowed") return { ok: false };

        const fine = daysOverdue(loan) * FINE_PER_DAY;
        set((s) => ({
          loans: s.loans.map((l) =>
            l.id === id
              ? { ...l, status: "Returned", returnedAt: new Date().toISOString(), fine }
              : l
          ),
        }));
        return { ok: true, fine };
      },

      // DEV ONLY: moves the due date so you can test the overdue fine.
      devBackdate: (id, days) =>
        set((s) => ({
          loans: s.loans.map((l) =>
            l.id === id
              ? { ...l, dueDate: new Date(Date.now() - days * DAY).toISOString() }
              : l
          ),
        })),
    }),
    { name: "library-loans" }
  )
);