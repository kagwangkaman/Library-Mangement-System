import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function QuickActionCard({ to, Icon, title, text }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-700 text-white">
        <Icon className="h-7 w-7" />
      </span>
      <span className="flex-1">
        <span className="block font-bold text-slate-900">{title}</span>
        <span className="block text-sm text-slate-500">{text}</span>
      </span>
      <ArrowRight className="h-5 w-5 text-slate-700 transition group-hover:translate-x-1" />
    </Link>
  );
}