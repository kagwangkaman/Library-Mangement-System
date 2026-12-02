import { Link } from "react-router-dom";
import { Star, ArrowRight, BookOpen } from "lucide-react";
import { coverColor } from "../../store/useBookStore";

export default function RecommendedBooks({ books = [] }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Star className="h-6 w-6 fill-slate-700" /> Recommended Books
        </h2>
        <Link
          to="/member/books"
          className="flex items-center gap-1 text-sm font-medium text-slate-700 hover:underline"
        >
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {books.length === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
          No recommendations yet.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-3 items-stretch gap-3">
          {books.map((book) => (
            <div key={book.id} className="flex min-w-0 flex-col text-center">
              {book.cover ? (
                <img src={book.cover} alt="" className="mx-auto aspect-[2/3] w-full rounded-lg object-cover shadow" />
              ) : (
                <div
                  className={`mx-auto flex aspect-[2/3] w-full items-center justify-center rounded-lg text-white shadow ${coverColor(book.category)}`}
                >
                  <BookOpen aria-hidden="true" className="h-8 w-8 opacity-80" />
                </div>
              )}
              <p className="mt-2 min-h-10 line-clamp-2 break-words text-sm font-bold leading-tight text-slate-900">{book.title}</p>
              <p className="min-h-4 line-clamp-1 text-xs text-slate-500">{book.author}</p>
              <Link
                to={`/member/books/${book.id}`}
                className="mt-auto block w-full rounded-lg bg-slate-800 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-900"
              >
                View Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}