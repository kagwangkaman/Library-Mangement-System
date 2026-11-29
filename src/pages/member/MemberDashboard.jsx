import { useState } from "react";
import { Library, ListChecks, CreditCard, UserCog, BookOpen, CalendarDays, Check } from "lucide-react";
import WelcomeBanner from "../../components/member/WelcomeBanner";
import QuickActionCard from "../../components/member/QuickActionCard";
import StatCard from "../../components/member/StatCard";
import LoansTable from "../../components/member/LoansTable";
import DueReminderCard from "../../components/member/DueReminderCard";
import RecommendedBooks from "../../components/member/RecommendedBooks";
import { useAuthStore } from "../../store/useAuthStore";

// These are navigation shortcuts, not database data, so they stay.
const quickActions = [
  { to: "/member/books", Icon: Library, title: "Browse Books", text: "Find your next read" },
  { to: "/member/borrowings", Icon: ListChecks, title: "View My Borrowings", text: "Check your loans" },
  { to: "/member/fines", Icon: CreditCard, title: "Pay Fine", text: "Settle outstanding fines" },
  { to: "/member/profile", Icon: UserCog, title: "Update Profile", text: "Keep your info current" },
];

export default function MemberDashboard() {
  // The logged-in user comes from the auth store.
  const user = useAuthStore((s) => s.user);

  // Empty until the API is connected.
  const [stats] = useState({ borrowed: 0, active: 0, available: 0 });
  const [loans] = useState([]);
  const [reminder] = useState(null);
  const [recommended] = useState([]);

  // Later, when the server is ready:
  // useEffect(() => {
  //   api.get("/member/dashboard").then((res) => { ... });
  // }, []);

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
          <LoansTable loans={loans} />
        </div>

        <div className="space-y-5">
          <DueReminderCard reminder={reminder} />
          <RecommendedBooks books={recommended} />
        </div>
      </div>
    </div>
  );
}