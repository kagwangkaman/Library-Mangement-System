import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Undo2, Library } from "lucide-react";
import ConfirmModal from "../../components/common/ConfirmModal";
import { useAuthStore } from "../../store/useAuthStore";
import {
  useLoanStore,
  displayStatus,
  daysOverdue,
  FINE_PER_DAY,
} from "../../store/useLoanStore";
import { useNotificationStore } from "../../store/useNotificationStore";

const TABS = ["All", "Pending", "Borrowed", "Overdue", "Returned"];

const statusStyles = {
  Pending: "bg-amber-100 text-amber-700",
  Borrowed: "bg-green-100 text-green-700",
  Overdue: "bg-red-100 text-red-700",
  Returned: "bg-slate-200 text-slate-600",
  Rejected: "bg-red-100 text-red-700",
};

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
    : "-";

const peso = (n) => `₱${n.toLocaleString()}`;

export default function MemberLoans() {
  const user = useAuthStore((s) => s.user);
  const allLoans = useLoanStore((s) => s.loans);
  const returnBook = useLoanStore((s) => s.returnBook);
  const fetchLoans = useLoanStore((s) => s.fetchLoans);
  const addNotification = useNotificationStore((s) => s.add);

  useEffect(() => {
    if (user) fetchLoans({ user_id: user.id });
  }, [user, fetchLoans]);

  const [tab, setTab] = useState("All");
  const [returning, setReturning] = useState(null); // the loan being returned
  const [notice, setNotice] = useState("");

  // only this member's loans, newest first
  const loans = useMemo(
    () =>
      allLoans
        .filter((l) => l.userId === user?.id)
        .sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt)),
    [allLoans, user]
  );

  const counts = useMemo(() => {
    const c = { All: loans.length };
    TABS.slice(1).forEach((t) => (c[t] = loans.filter((l) => displayStatus(l) === t).length));
    return c;
  }, [loans]);

  const visible = tab === "All" ? loans : loans.filter((l) => displayStatus(l) === tab);

  const returningFine = returning ? daysOverdue(returning) * FINE_PER_DAY : 0;

  const confirmReturn = async () => {
    const result = await returnBook(returning.id);
    if (result.ok) {
      const msg =
        result.fine > 0
          ? `You returned "${returning.title}". Fine to settle: ${peso(result.fine)}.`
          : `You returned "${returning.title}". Thank you!`;
      setNotice(msg);
      addNotification(msg);
    }
    setReturning(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Borrowed Books</h1>
        <p className="text-slate-600">Track your requests, due dates and returns.</p>
      </div>

      {notice && (
        <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </p>
      )}

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        {/* status tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                tab === t
                  ? "bg-slate-800 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t} <span className="opacity-70">({counts[t]})</span>
            </button>
          ))}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="rounded-l-lg px-3 py-2.5 font-medium">Book</th>
                <th className="px-3 py-2.5 font-medium">Requested</th>
                <th className="px-3 py-2.5 font-medium">Borrowed</th>
                <th className="px-3 py-2.5 font-medium">Due Date</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="rounded-r-lg px-3 py-2.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-12 text-center">
                    <p className="text-slate-500">
                      {loans.length === 0
                        ? "You haven't borrowed any books yet."
                        : `No ${tab.toLowerCase()} books.`}
                    </p>
                    {loans.length === 0 && (
                      <Link
                        to="/member/books"
                        className="mt-3 inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
                      >
                        <Library className="h-4 w-4" /> Browse Books
                      </Link>
                    )}
                  </td>
                </tr>
              ) : (
                visible.map((loan) => {
                  const status = displayStatus(loan);
                  const overdueDays = daysOverdue(loan);
                  const canReturn = loan.status === "Borrowed";

                  return (
                    <tr key={loan.id}>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          {loan.cover ? (
                            <img src={loan.cover} alt="" className="h-10 w-7 shrink-0 rounded object-cover" />
                          ) : (
                            <span className="h-10 w-7 shrink-0 rounded bg-slate-300" />
                          )}
                          <span>
                            <span className="block font-medium text-slate-900">{loan.title}</span>
                            <span className="block text-xs text-slate-500">{loan.author}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-slate-700">{formatDate(loan.requestedAt)}</td>
                      <td className="px-3 py-3 text-slate-700">{formatDate(loan.borrowedAt)}</td>
                      <td className="px-3 py-3 text-slate-700">{formatDate(loan.dueDate)}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[status] || "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {status}
                        </span>
                        {status === "Overdue" && (
                          <p className="mt-1 text-xs text-red-600">
                            {overdueDays} day{overdueDays > 1 ? "s" : ""} late · {peso(overdueDays * FINE_PER_DAY)}
                          </p>
                        )}
                        {status === "Returned" && loan.fine > 0 && (
                          <p className="mt-1 text-xs text-red-600">Fine: {peso(loan.fine)}</p>
                        )}
                        {status === "Pending" && (
                          <p className="mt-1 text-xs text-slate-500">Waiting for approval</p>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {canReturn && (
                          <button
                            type="button"
                            onClick={() => setReturning(loan)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-900"
                          >
                            <Undo2 className="h-4 w-4" /> Return
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        open={!!returning}
        title="Return this book?"
        message={
          returning
            ? returningFine > 0
              ? `"${returning.title}" is ${daysOverdue(returning)} day(s) overdue. A fine of ${peso(returningFine)} will be recorded.`
              : `Confirm that you are returning "${returning.title}".`
            : ""
        }
        confirmText="Return book"
        onConfirm={confirmReturn}
        onCancel={() => setReturning(null)}
      />
    </div>
  );
}