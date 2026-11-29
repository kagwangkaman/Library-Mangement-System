import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function ActionOption({ to, Icon, title, text }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-indigo-300 hover:bg-white hover:shadow-md"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-slate-800">
        <Icon className="h-5 w-5" />
      </span>
      <span className="flex-1">
        <span className="block text-base font-bold leading-tight text-slate-900">{title}</span>
        <span className="block text-xs leading-snug text-slate-600">{text}</span>
      </span>
      <ChevronRight className="h-4 w-4 text-slate-700 transition group-hover:translate-x-1" />
    </Link>
  );
}