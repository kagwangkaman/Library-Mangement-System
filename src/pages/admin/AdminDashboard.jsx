import { useEffect, useState } from "react";
import { BookOpen, Users, ClipboardList, Calendar, CreditCard, BarChart3 } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { reportsAPI } from "../../api";
import { useLoanStore } from "../../store/useLoanStore";
import { useBookStore } from "../../store/useBookStore";
import PageSkeleton from "../../components/common/PageSkeleton";

const statCards = [
  { Icon: BookOpen, label: "Total Books", key: "total_books", tone: "slate" },
  { Icon: Users, label: "Total Members", key: "total_members", tone: "purple" },
  { Icon: ClipboardList, label: "Pending Requests", key: "pending_requests", tone: "amber" },
  { Icon: Calendar, label: "Active Loans", key: "active_loans", tone: "green" },
  { Icon: CreditCard, label: "Total Fines", key: "total_fines", tone: "red" },
];

export default function AdminDashboard() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    reportsAPI.get()
      .then((r) => {
        if (active) setReports(r.data);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Could not load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <PageSkeleton />;
  }

  if (error) {
    return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-600">Manage the library catalog, members, and borrow requests.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => {
          const value = reports?.[card.key] ?? 0;
          return (
            <div key={card.label} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{card.label}</p>
                  <p className="text-3xl font-extrabold text-slate-900">{value}</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                  <card.Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <a
              href="/admin/books"
              className="block px-4 py-3 rounded-xl bg-slate-800 text-white font-medium text-center hover:bg-slate-900 transition"
            >
              Manage Books
            </a>
            <a
              href="/admin/members"
              className="block px-4 py-3 rounded-xl bg-slate-800 text-white font-medium text-center hover:bg-slate-900 transition"
            >
              Manage Members
            </a>
            <a
              href="/admin/loans"
              className="block px-4 py-3 rounded-xl bg-slate-800 text-white font-medium text-center hover:bg-slate-900 transition"
            >
              Process Requests & Returns
            </a>
            <a
              href="/admin/settings"
              className="block px-4 py-3 rounded-xl bg-slate-800 text-white font-medium text-center hover:bg-slate-900 transition"
            >
              Reports & Settings
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
