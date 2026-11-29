import { BookOpen, Clock, Bell } from "lucide-react";
import bgImg from "../../assets/login-bg.jpg";
import Logo from "../common/Logo";

const perks = [
  { Icon: BookOpen, title: "Borrow Books", text: "Discover and borrow your favorite books." },
  { Icon: Clock, title: "Track Your Borrowings", text: "View your current loans and due dates." },
  { Icon: Bell, title: "Get Reminders", text: "Never miss a return date." },
];

export default function AuthLayout({ heading, text, children }) {
  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      {/* left panel (desktop only) */}
      <aside className="relative isolate hidden flex-col justify-between overflow-hidden p-12 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start">
        <img src={bgImg} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-slate-900/30" />

        <Logo stacked />

        <div>
          <h1 className="text-6xl font-extrabold tracking-tight [text-shadow:0_2px_4px_rgba(0,0,0,0.5)]">
            {heading}
          </h1>
          <p className="mt-4 max-w-md text-2xl leading-snug text-white/85">{text}</p>
          <div className="mt-6 h-0.5 w-24 bg-white/40" />

          <ul className="mt-8 space-y-5">
            {perks.map(({ Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                  <Icon className="h-6 w-6" />
                </span>
                <span>
                  <span className="block text-lg font-medium">{title}</span>
                  <span className="block text-sm text-white/75">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div />
      </aside>

      {/* right side */}
      <main className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}