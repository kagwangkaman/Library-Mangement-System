import { create } from "zustand";
import { booksAPI } from "../api";
import { defaultBookCover } from "../utils/bookCovers";

function normalizeBook(book) {
  const copies = book.copies ?? 1;
  return {
    ...book,
    cover: book.cover || book.cover_url || book.coverUrl || defaultBookCover(book.title),
    copies,
    available: book.available ?? copies,
  };
}

export const useBookStore = create((set) => ({
  books: [],
  loading: false,

  fetchBooks: async () => {
    set({ loading: true });
    try {
      const result = await booksAPI.list();
      const books = result.data.map(normalizeBook);
      set({ books, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  addBook: async (data) => {
    const result = await booksAPI.create(data);
    const book = normalizeBook(result.data);
    set((s) => ({ books: [...s.books, book] }));
    return book;
  },

  updateBook: async (id, data) => {
    const result = await booksAPI.update(id, data);
    const book = normalizeBook(result.data);
    set((s) => ({
      books: s.books.map((b) => (b.id === id ? book : b)),
    }));
    return book;
  },

  deleteBook: async (id) => {
    await booksAPI.remove(id);
    set((s) => ({ books: s.books.filter((b) => b.id !== id) }));
  },
}));

// Copies left = total copies minus requests that are Pending or Borrowed.
export function availableCopies(book, loans) {
  const taken = loans.filter(
    (l) => String(l.bookId) === String(book.id) && ["Pending", "Borrowed"].includes(l.status)
  ).length;
  return Math.max(book.copies - taken, 0);
}

// Placeholder cover colors until real cover images exist.
const COVER_COLORS = {
  Technology: "bg-sky-800",
  "Self-Help": "bg-amber-600",
  Fiction: "bg-rose-800",
  "Science Fiction": "bg-indigo-900",
  Science: "bg-teal-800",
  History: "bg-stone-700",
  Business: "bg-emerald-800",
  Fantasy: "bg-purple-800",
};
export const coverColor = (category) => COVER_COLORS[category] || "bg-slate-700";
