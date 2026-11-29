import { BookOpen, Clock, Users, ShieldCheck } from "lucide-react";
import FeatureItem from "./FeatureItem";

const features = [
  {
    title: "Wide Collection",
    text: "Access a vast collection of books and resources.",
    Icon: BookOpen,
  },
  {
    title: "Easy Borrowing",
    text: "Borrow and return books with ease.",
    Icon: Clock,
  },
  {
    title: "Manage Your Account",
    text: "Track your loans and keep up with due dates.",
    Icon: Users,
  },
  {
    title: "Reliable & Secure",
    text: "Your data is safe with us.",
    Icon: ShieldCheck,
  },
];

export default function FeatureSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-14 lg:-mt-1">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
        {features.map((feature) => (
          <FeatureItem key={feature.title} {...feature} />
        ))}
      </div>
    </section>
  );
}