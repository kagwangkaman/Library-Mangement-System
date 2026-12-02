import { BookOpen, ClipboardList, CalendarDays, CreditCard } from "lucide-react";
import FeatureItem from "./FeatureItem";

const features = [
  {
    title: "Browse the catalogue",
    text: "Search by title, author or category.",
    Icon: BookOpen,
  },
  {
    title: "Request a loan",
    text: "Send a request and follow its status.",
    Icon: ClipboardList,
  },
  {
    title: "Keep track",
    text: "See your borrowed books and due dates.",
    Icon: CalendarDays,
  },
  {
    title: "Check fines",
    text: "Review fines and demo payment history.",
    Icon: CreditCard,
  },
];

export default function FeatureSection() {
  return (
    <section className="relative mx-auto max-w-7xl px-6 pb-16 pt-10 sm:pt-14">
      <div className="mb-7 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-900">The essentials</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Borrowing, without the guesswork.
        </h2>
        <p className="mt-2 text-slate-600">
          Find a title, follow your request, and keep an eye on your library account.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <FeatureItem key={feature.title} {...feature} />
        ))}
      </div>
    </section>
  );
}