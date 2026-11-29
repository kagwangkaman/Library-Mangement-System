import { useMemo } from "react";
import { Library, ListChecks, CreditCard, UserCog, BookOpen, CalendarDays, Check } from "lucide-react";
import WelcomeBanner from "../../components/member/WelcomeBanner";
import QuickActionCard from "../../components/member/QuickActionCard";
import StatCard from "../../components/member/StatCard";
import LoansTable from "../../components/member/LoansTable";
import DueReminderCard from "../../components/member/DueReminderCard";
import RecommendedBooks from "../../components/member/RecommendedBooks";
import { useAuthStore } from "../../store/useAuthStore";
import { useBookStore, availableCopies } from "../../store/useBookStore";
import { useLoanStore, displayStatus, daysOverdue } from "../../store/useLoanStore";

const quickActions = [
  { to: "/member/books", Icon: Library, title: "Browse Books", text: "Find your next read" },
  { to: "/member/loans", Icon: ListChecks, title: "My Borrowed Books", text: "Check your loans" },
  { to: "/member/fines", Icon: CreditCard, title: "Pay Fine", text: "Settle outstanding fines" },
  { to: "/member/profile", Icon: UserCog, title: "Update Profile", text: "Keep your info current" },
];

const DAY = 86400000;
const fmt = (d) =>
  d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "";

export default function MemberDashboard() {
  const user = useAuthStore((s) => s.user);
  const books = useBookStore((s) => s.books);
  const allLoans = useLoanStore((s) => s.loans);

  const myLoans = useMemo(
    () => allLoans.filter((l) => l.userId === user?.id),
    [allLoans, user]
  );

  const stats = useMemo(
    () => ({
      // everything approved at some point, including returned books
      borrowed: myLoans.filter((l) => ["Borrowed", "Returned"].includes(l.status)).length,
      // books held right now (overdue ones are still "Borrowed" in the store)
      active: myLoans.filter((l) => l.status === "Borrowed").length,
      // titles with at least one free copy
      available: books.filter((b) => availableCopies(b, allLoans) > 0).length,
    }),
    [myLoans, books, allLoans]
  );

  // latest unfinished loans, shaped for the table
  const currentLoans = useMemo(
    () =>
      myLoans
        .filter((l) => ["Pending", "Borrowed"].includes(l.status))
        .sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt))
        .slice(0, 5)
        .map((l) => ({
          id: l.id,
          title: l.title,
          author: l.author,
          cover: l.cover,
          borrowed: fmt(l.borrowedAt),
          due: fmt(l.dueDate),
          status: displayStatus(l),
        })),
    [myLoans]
  );

  // due within 3 days, or already overdue
  const reminder = useMemo(() => {
    const soon = myLoans
      .filter((l) => l.status === "Borrowed" && l.dueDate)
      .filter((l) => new Date(l.dueDate).getTime() - Date.now() <= 3 * DAY)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    if (soon.length === 0) return null;
    return {
      count: soon.length,
      title: soon[0].title,
      due: fmt(soon[0].dueDate),
      overdue: daysOverdue(soon[0]) > 0,
    };
  }, [myLoans]);

  // available titles the member isn't already holding or waiting on
  const recommended = useMemo(() => {
    const held = new Set(
      myLoans.filter((l) => ["Pending", "Borrowed"].includes(l.status)).map((l) => String(l.bookId))
    );
    return books
      .map((b) => ({ ...b, free: availableCopies(b, allLoans) }))
      .filter((b) => b.free > 0 && !held.has(String(b.id)))
      .sort((a, b) => b.free - a.free || a.title.localeCompare(b.title))
      .slice(0, 3);
  }, [books, allLoans, myLoans]);

  return (
    <div className="space-y-5">
      <WelcomeBanner name={user?.name?.split(" ")[0]} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map((action) => (
          <QuickActionCard key={action.title} {...action} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard Icon={BookOpen} value={stats.borrowed} label="Books Borrowed" tone="slate" />
            <StatCard Icon={CalendarDays} value={stats.active} label="Active Loans" tone="purple" />
            <StatCard Icon={Check} value={stats.available} label="Available Books" tone="green" />
          </div>
          <LoansTable loans={currentLoans} />
        </div>

        <div className="space-y-5">
          <DueReminderCard reminder={reminder} />
          <RecommendedBooks books={recommended} />
        </div>
      </div>
    </div>
  );
}