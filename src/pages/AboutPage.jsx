import { Link } from "react-router-dom";
import { BookOpen, Clock, UserCog, ShieldCheck, ClipboardCheck, CalendarCheck } from "lucide-react";
import PublicLayout from "../components/layout/PublicLayout";
import PageBanner from "../components/layout/PageBanner";
import { LOAN_DAYS, FINE_PER_DAY } from "../store/useLoanStore";

const features = [
  { Icon: BookOpen, title: "Wide Collection", text: "Search and browse the library's books by title, author or category." },
  { Icon: Clock, title: "Easy Borrowing", text: "Send a borrow request online and return books with a few clicks." },
  { Icon: CalendarCheck, title: "Due Date Tracking", text: "See what you borrowed, when it is due and any fines at a glance." },
  { Icon: UserCog, title: "Manage Your Account", text: "Keep your profile and password up to date." },
  { Icon: ClipboardCheck, title: "Librarian Approval", text: "Every request is reviewed by a librarian before it is approved." },
  { Icon: ShieldCheck, title: "Reliable & Secure", text: "Your account is protected and your records stay organized." },
];

const steps = [
  { title: "Create an account", text: "Register with your name and email." },
  { title: "Browse the catalog", text: "Search for a book and check if a copy is available." },
  { title: "Send a borrow request", text: "Confirm the request from the book's page." },
  { title: "Wait for approval", text: "A librarian approves it and your due date is set." },
  { title: "Return on time", text: `Books can be kept for ${LOAN_DAYS} days. Late returns have a fine of ₱${FINE_PER_DAY} per day.` },
];

// Edit this list to match your group.
const team = [
  "Mark Allen C. Salomon",
  "Rem Ivan Recelis",
  "Jimrie Parado",
  "Nhicos Gonzales",
];

const initials = (name) =>
  name
    .split(" ")
    .filter((w) => /^[A-Za-z]/.test(w) && !w.endsWith("."))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

export default function AboutPage() {
  return (
    <PublicLayout>
      <PageBanner
        title="About Us"
        text="A simple way to discover, borrow and manage library books online."
      />

      <div className="mx-auto max-w-7xl space-y-16 px-6 py-14">
        {/* mission */}
        <section className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-slate-900">Knowledge Today, A Brighter Tomorrow</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            The Library Management System replaces paper records with one place for members and
            librarians. Members can find books and track their loans, while librarians manage the
            catalog, approve requests and handle returns.
          </p>
        </section>

        {/* features */}
        <section>
          <h2 className="text-center text-2xl font-bold text-slate-900">What you can do</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-white p-6 shadow-sm">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-slate-800">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-1 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* how it works */}
        <section>
          <h2 className="text-center text-2xl font-bold text-slate-900">How it works</h2>
          <ol className="mx-auto mt-8 max-w-3xl space-y-4">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4 rounded-2xl bg-white p-5 shadow-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-800 font-bold text-white">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-bold text-slate-900">{step.title}</span>
                  <span className="block text-slate-600">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* team */}
        <section>
          <h2 className="text-center text-2xl font-bold text-slate-900">Project team</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((name) => (
              <div key={name} className="rounded-2xl bg-white p-6 text-center shadow-sm">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-700 text-xl font-bold text-white">
                  {initials(name)}
                </span>
                <p className="mt-3 font-semibold text-slate-900">{name}</p>
              </div>
            ))}
          </div>
        </section>

        {/* call to action */}
        <section className="rounded-3xl bg-slate-800 px-6 py-10 text-center text-white">
          <h2 className="text-2xl font-bold">Ready to start reading?</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="rounded-xl bg-indigo-300 px-6 py-3 font-semibold text-slate-900 transition hover:bg-indigo-200">
              Create Account
            </Link>
            <Link to="/books" className="rounded-xl border border-white/80 px-6 py-3 font-semibold transition hover:bg-white/10">
              Browse Books
            </Link>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}