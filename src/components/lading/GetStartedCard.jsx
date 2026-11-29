import { LogIn, UserPlus, BookOpen } from "lucide-react";
import ActionOption from "./ActionOption";

const options = [
  {
    title: "Login",
    text: "Access your account, loans and due dates.",
    to: "/login",
    Icon: LogIn,
  },
  {
    title: "Create an account",
    text: "Join to borrow books and track your borrowings.",
    to: "/register",
    Icon: UserPlus,
  },
  {
    title: "Browse books",
    text: "Look through the catalog without an account.",
    to: "/books",
    Icon: BookOpen,
  },
];

export default function GetStartedCard() {
  return (
    <aside className="rounded-2xl bg-white/95 p-5 shadow-2xl backdrop-blur">
        <h2 className="text-center text-2xl font-bold text-slate-900">Get Started</h2>
        <p className="mt-1 text-center text-sm text-slate-700">Choose how you want to continue:</p>

        <div className="mt-4 space-y-2">
            {options.map((option) => (
            <ActionOption key={option.title} {...option} />
            ))}
        </div>
    </aside>
  );
}