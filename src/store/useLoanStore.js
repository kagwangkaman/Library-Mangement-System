import { create } from "zustand";
import { loansAPI } from "../api/index.js";
import { defaultBookCover } from "../utils/bookCovers";

export const LOAN_DAYS = 14; // how long a book can be kept
export const FINE_PER_DAY = 5; // pesos per overdue day, change as you like
const DAY = 86400000;
const PENDING_DEMO_PAYMENTS_KEY = "library-pending-demo-payments";

function isOffline() {
  return typeof navigator !== "undefined" && !navigator.onLine;
}

function isNetworkUnavailable(err) {
  return isOffline() || !err.response || err.response.status >= 500;
}

function readPendingDemoPayments() {
  if (typeof window === "undefined") return [];
  const saved = window.localStorage.getItem(PENDING_DEMO_PAYMENTS_KEY);
  if (!saved) return [];
  const payments = JSON.parse(saved);
  if (!Array.isArray(payments)) {
    throw new Error("Saved demo payment data is invalid. Clear this browser's saved data and try again.");
  }
  return payments;
}

function savePendingDemoPayments(payments) {
  if (typeof window === "undefined") {
    throw new Error("Offline demo payments are only available in a browser.");
  }
  window.localStorage.setItem(PENDING_DEMO_PAYMENTS_KEY, JSON.stringify(payments));
}

function loansCacheKey(userId) {
  return `library-loans-${userId}`;
}

function readCachedLoans(userId) {
  if (typeof window === "undefined") return null;
  const saved = window.localStorage.getItem(loansCacheKey(userId));
  return saved ? JSON.parse(saved) : null;
}

function cacheLoan(userId, loan) {
  const cached = readCachedLoans(userId);
  if (!cached) return;
  const next = cached.map((item) => (String(item.id) === String(loan.id) ? loan : item));
  window.localStorage.setItem(loansCacheKey(userId), JSON.stringify(next));
}

function rememberOfflinePayment(loan) {
  const payments = readPendingDemoPayments();
  const payment = {
    userId: loan.userId,
    loanId: loan.id,
    paidAt: new Date().toISOString(),
  };
  const next = payments.filter(
    (item) => !(String(item.userId) === String(loan.userId) && String(item.loanId) === String(loan.id))
  );
  next.push(payment);
  savePendingDemoPayments(next);
  return payment;
}

function normalize(loan) {
  if (!loan) return loan;
  return {
    id: loan.id,
    userId: loan.user_id,
    bookId: loan.book_id,
    title: loan.title,
    author: loan.author,
    cover: loan.cover_url || loan.coverUrl || loan.cover || defaultBookCover(loan.title),
    status: loan.status,
    requestedAt: loan.requested_at,
    borrowedAt: loan.borrowed_at,
    dueDate: loan.due_date,
    returnedAt: loan.returned_at,
    fine: loan.fine,
    finePaid: Boolean(loan.fine_paid || loan.fine_paid_at || loan.finePaidAt),
    finePaidAt: loan.fine_paid_at || loan.finePaidAt || null,
    finePaymentMethod: loan.fine_payment_method || loan.finePaymentMethod || null,
    finePaymentPendingSync: Boolean(loan.fine_payment_pending_sync || loan.finePaymentPendingSync),
  };
}

export function daysOverdue(loan, now = Date.now()) {
  if (loan.status !== "Borrowed" || !loan.dueDate) return 0;
  const days = Math.floor((now - new Date(loan.dueDate).getTime()) / DAY);
  return days > 0 ? days : 0;
}

// "Overdue" is worked out from the due date, so it is never stored.
export function displayStatus(loan) {
  return daysOverdue(loan) > 0 ? "Overdue" : loan.status;
}

export const useLoanStore = create((set, get) => ({
  loans: [],
  offlineMode: false,

  setOfflineMode: (offlineMode) => set({ offlineMode }),

  fetchLoans: async (params) => {
    const userId = params?.user_id;
    let rows;
    let offlineMode = isOffline();

    if (offlineMode && userId) {
      rows = readCachedLoans(userId);
      if (!rows) {
        throw new Error("No saved loan information is available offline. Connect to the internet and try again.");
      }
    } else {
      try {
        const result = await loansAPI.list(params);
        rows = result.data || [];
        if (userId && typeof window !== "undefined") {
          window.localStorage.setItem(loansCacheKey(userId), JSON.stringify(rows));
        }
      } catch (err) {
        if (!userId || !isNetworkUnavailable(err)) throw err;
        rows = readCachedLoans(userId);
        if (!rows) throw err;
        offlineMode = true;
      }
    }

    let loans = rows.map(normalize);
    let pendingPayments = readPendingDemoPayments();
    if (!offlineMode) {
      for (const payment of pendingPayments) {
        const loan = loans.find(
          (item) =>
            String(item.id) === String(payment.loanId) &&
            String(item.userId) === String(payment.userId)
        );
        if (!loan) continue;

        if (loan.finePaid) {
          pendingPayments = pendingPayments.filter(
            (item) => String(item.loanId) !== String(payment.loanId)
          );
          continue;
        }

        try {
          const result = await loansAPI.payFine(payment.loanId);
          const updated = normalize(result.data.loan);
          loans = loans.map((item) => (item.id === updated.id ? updated : item));
          pendingPayments = pendingPayments.filter(
            (item) => String(item.loanId) !== String(payment.loanId)
          );
          if (userId && typeof window !== "undefined") cacheLoan(userId, result.data.loan);
        } catch (err) {
          console.error("Could not sync offline demo fine payment:", err);
          if (isNetworkUnavailable(err)) offlineMode = true;
        }
      }
    }

    savePendingDemoPayments(pendingPayments);
    loans = loans.map((loan) => {
      const payment = pendingPayments.find(
        (item) =>
          String(item.loanId) === String(loan.id) &&
          String(item.userId) === String(loan.userId)
      );
      return payment
        ? {
            ...loan,
            finePaid: true,
            finePaidAt: payment.paidAt,
            finePaymentMethod: "demo",
            finePaymentPendingSync: true,
          }
        : loan;
    });

    set({ loans, offlineMode });
    return loans;
  },

  requestBorrow: async (book, userId) => {
    const active = get().loans.some(
      (l) =>
        l.userId === userId &&
        l.bookId === book.id &&
        ["Pending", "Borrowed"].includes(l.status)
    );
    if (active) return { ok: false, message: "You already have this book." };

    try {
      const result = await loansAPI.create({ user_id: userId, book_id: book.id });
      const loan = normalize(result.data.loan);
      set((s) => ({ loans: [loan, ...s.loans] }));
      return { ok: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Request failed.";
      return { ok: false, message: msg };
    }
  },

  approve: async (id) => {
    try {
      const result = await loansAPI.update(id, { status: "Borrowed" });
      const loan = normalize(result.data);
      set((s) => ({
        loans: s.loans.map((l) => (l.id === id ? loan : l)),
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.response?.data?.message || "Approve failed." };
    }
  },

  reject: async (id) => {
    try {
      const result = await loansAPI.update(id, { status: "Rejected" });
      const loan = normalize(result.data);
      set((s) => ({
        loans: s.loans.map((l) => (l.id === id ? loan : l)),
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.response?.data?.message || "Reject failed." };
    }
  },

  cancelRequest: async (id) => {
    try {
      const result = await loansAPI.cancel(id);
      const loan = normalize(result.data.loan);
      set((s) => ({
        loans: s.loans.map((l) => (l.id === id ? loan : l)),
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.response?.data?.message || "Cancel request failed." };
    }
  },

  payFine: async (id) => {
    const loan = get().loans.find((item) => String(item.id) === String(id));
    if (!loan) return { ok: false, message: "Loan not found in your saved records." };
    if (loan.finePaid && !loan.finePaymentPendingSync) {
      return { ok: true, message: "This fine is already marked as paid (Demo)." };
    }

    const saveOffline = () => {
      const payment = rememberOfflinePayment(loan);
      set((state) => ({
        offlineMode: true,
        loans: state.loans.map((item) =>
          String(item.id) === String(loan.id)
            ? {
                ...item,
                finePaid: true,
                finePaidAt: payment.paidAt,
                finePaymentMethod: "demo",
                finePaymentPendingSync: true,
              }
            : item
        ),
      }));
      return {
        ok: true,
        message: "Demo payment saved on this device. It will sync when you are online. No real money was charged.",
      };
    };

    if (isOffline()) {
      try {
        return saveOffline();
      } catch (err) {
        return { ok: false, message: err.message || "Could not save the offline demo payment." };
      }
    }

    try {
      const result = await loansAPI.payFine(id);
      const updatedLoan = normalize(result.data.loan);
      const pendingPayments = readPendingDemoPayments().filter(
        (item) => String(item.loanId) !== String(id)
      );
      savePendingDemoPayments(pendingPayments);
      if (typeof window !== "undefined") cacheLoan(updatedLoan.userId, result.data.loan);
      set((s) => ({
        offlineMode: false,
        loans: s.loans.map((l) => (String(l.id) === String(id) ? updatedLoan : l)),
      }));
      return { ok: true, message: result.data.message };
    } catch (err) {
      if (isNetworkUnavailable(err)) {
        try {
          return saveOffline();
        } catch (storageError) {
          return { ok: false, message: storageError.message || "Could not save the offline demo payment." };
        }
      }
      return { ok: false, message: err.response?.data?.message || "Demo payment failed." };
    }
  },

  returnBook: async (id) => {
    try {
      const result = await loansAPI.return(id);
      const loan = normalize(result.data.loan);
      set((s) => ({
        loans: s.loans.map((l) => (l.id === id ? loan : l)),
      }));
      return { ok: true, fine: result.data.fine };
    } catch (err) {
      return { ok: false, message: err.response?.data?.message || "Return failed." };
    }
  },

  // DEV ONLY: moves the due date so you can test the overdue fine.
  devBackdate: async (id, days) => {
    const dueDate = new Date(Date.now() - days * DAY).toISOString();
    try {
      const result = await loansAPI.update(id, { status: "Borrowed", due_date: dueDate });
      const loan = normalize(result.data);
      set((s) => ({
        loans: s.loans.map((l) => (l.id === id ? loan : l)),
      }));
    } catch (err) {
      console.error("devBackdate failed:", err);
    }
  },
}));
