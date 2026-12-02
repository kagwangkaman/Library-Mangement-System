import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-[#f4f1e9] text-slate-700">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <BookOpen className="h-7 w-7 text-emerald-950" strokeWidth={1.8} />
          <div>
            <p className="font-semibold text-slate-900">SilidAklat</p>
            <p className="text-sm text-slate-600">Knowledge Today, A Brighter Tomorrow</p>
          </div>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
          <Link to="/books" className="hover:text-emerald-900">Browse books</Link>
          <Link to="/about" className="hover:text-emerald-900">About</Link>
          <Link to="/contact" className="hover:text-emerald-900">Contact</Link>
        </nav>
        <p className="text-xs text-slate-500">SilidAklat · Library catalogue and member services</p>
      </div>
    </footer>
  );
}
