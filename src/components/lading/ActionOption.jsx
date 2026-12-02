import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function ActionOption({ to, Icon, title, text }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-3 transition-colors hover:border-emerald-800/40 hover:bg-emerald-50/50"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#edf2e8] text-emerald-900">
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