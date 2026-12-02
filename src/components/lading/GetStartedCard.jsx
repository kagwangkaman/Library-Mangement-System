import { LogIn, UserPlus, BookOpen } from "lucide-react";
import ActionOption from "./ActionOption";

const options = [
  {
    title: "Browse the catalogue",
    text: "See what's on the shelves.",
    to: "/books",
    Icon: BookOpen,
  },
  {
    title: "Log in",
    text: "Check your loans and due dates.",
    to: "/login",
    Icon: LogIn,
  },
  {
    title: "Join the library",
    text: "Create an account to request books.",
    to: "/register",
    Icon: UserPlus,
  },
];

export default function GetStartedCard() {
  return (
    <aside className="rounded-2xl border border-white/70 bg-[#fffdf8]/95 p-5 text-slate-900 shadow-xl shadow-black/20 backdrop-blur">
        <h2 className="text-2xl font-bold">Start here</h2>
        <p className="mt-1 text-sm text-slate-600">Pick up where you need to.</p>

        <div className="mt-4 space-y-2">
            {options.map((option) => (
            <ActionOption key={option.title} {...option} />
            ))}
        </div>
    </aside>
  );
}