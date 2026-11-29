import { create } from "zustand";
import { persist } from "zustand/middleware";

// TEMPORARY sample catalog. Later: GET /books from the MySQL server.
const seed = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", category: "Technology", copies: 3, year: 2008, description: "A handbook of agile software craftsmanship that shows how to write code that is easy to read and maintain." },
  { id: 2, title: "Atomic Habits", author: "James Clear", category: "Self-Help", copies: 4, year: 2018, description: "A practical guide to building good habits and breaking bad ones through small, steady changes." },
  { id: 3, title: "The Great Gatsby", author: "F. Scott Fitzgerald", category: "Fiction", copies: 2, year: 1925, description: "A story of wealth, love and the American dream in the Jazz Age." },
  { id: 4, title: "Dune", author: "Frank Herbert", category: "Science Fiction", copies: 2, year: 1965, description: "On the desert planet Arrakis, a young heir is drawn into a struggle over the most valuable resource in the universe." },
  { id: 5, title: "Project Hail Mary", author: "Andy Weir", category: "Science Fiction", copies: 1, year: 2021, description: "A lone astronaut wakes up on a spaceship with no memory and must save humanity." },
  { id: 6, title: "1984", author: "George Orwell", category: "Fiction", copies: 3, year: 1949, description: "A classic novel about surveillance, propaganda and the loss of individual freedom." },
  { id: 7, title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", copies: 2, year: 1988, description: "An accessible tour of black holes, the Big Bang and the nature of time." },
  { id: 8, title: "Sapiens", author: "Yuval Noah Harari", category: "History", copies: 3, year: 2011, description: "A sweeping history of humankind, from early humans to the modern age." },
  { id: 9, title: "The Pragmatic Programmer", author: "Andrew Hunt and David Thomas", category: "Technology", copies: 2, year: 1999, description: "Practical advice for developers on tools, habits and ways of thinking." },
  { id: 10, title: "Noli Me Tangere", author: "Jose Rizal", category: "Fiction", copies: 5, year: 1887, description: "Rizal's novel about colonial Philippine society and the need for reform." },
  { id: 11, title: "Rich Dad Poor Dad", author: "Robert T. Kiyosaki", category: "Business", copies: 3, year: 1997, description: "Lessons on money and investing drawn from two very different father figures." },
  { id: 12, title: "The Hobbit", author: "J.R.R. Tolkien", category: "Fantasy", copies: 3, year: 1937, description: "Bilbo Baggins leaves his quiet home for an adventure with dwarves and a dragon." },
];

export const useBookStore = create(
  persist(
    () => ({
      books: seed, // { id, title, author, category, copies, year, description, cover? }
    }),
    { name: "library-books" }
  )
);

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