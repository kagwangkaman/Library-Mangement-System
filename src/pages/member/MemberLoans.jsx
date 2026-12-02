import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Undo2, Library, XCircle, CreditCard } from "lucide-react";
import ConfirmModal from "../../components/common/ConfirmModal";
import { useAuthStore } from "../../store/useAuthStore";
import {
  useLoanStore,
  displayStatus,
  daysOverdue,
  FINE_PER_DAY,
} from "../../store/useLoanStore";
import { useNotificationStore } from "../../store/useNotificationStore";

const TABS = ["All", "Pending", "Borrowed", "Overdue", "Returned", "Cancelled"];

const statusStyles = {
  Pending: "bg-amber-100 text-amber-700",
  Borrowed: "bg-green-100 text-green-700",
  Overdue: "bg-red-100 text-red-700",
  Returned: "bg-slate-200 text-slate-600",
  Cancelled: "bg-slate-200 text-slate-600",
  Rejected: "bg-red-100 text-red-700",
};

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
    : "-";

const peso = (n) => `₱${n.toLocaleString()}`;

export default function MemberLoans({ finesOnly = false }) {
  const user = useAuthStore((s) => s.user);
  const allLoans = useLoanStore((s) => s.loans);
  const returnBook = useLoanStore((s) => s.returnBook);
  const cancelRequest = useLoanStore((s) => s.cancelRequest);
  const payFine = useLoanStore((s) => s.payFine);
  const fetchLoans = useLoanStore((s) => s.fetchLoans);
  const offlineMode = useLoanStore((s) => s.offlineMode);
  const setOfflineMode = useLoanStore((s) => s.setOfflineMode);
  const addNotification = useNotificationStore((s) => s.add);

  const [tab, setTab] = useState("All");
  const [returning, setReturning] = useState(null); // the loan being returned
  const [canceling, setCanceling] = useState(null);
  const [payingFine, setPayingFine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const loadLoans = () => {
      fetchLoans({ user_id: user.id })
        .then(() => {
          if (active) setLoadError("");
        })
        .catch((err) => {
          if (active) {
            setLoadError(
              err.response?.data?.message ||
                err.message ||
                "Could not load your borrowed books."
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };
    const handleOffline = () => setOfflineMode(true);
    loadLoans();
    window.addEventListener("online", loadLoans);
    window.addEventListener("offline", handleOffline);
    return () => {
      active = false;
      window.removeEventListener("online", loadLoans);
      window.removeEventListener("offline", handleOffline);
    };
  }, [user, fetchLoans, setOfflineMode]);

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

  const visible = finesOnly
    ? loans.filter((loan) => loan.status === "Returned" && loan.fine > 0)
    : tab === "All"
      ? loans
      : loans.filter((loan) => displayStatus(loan) === tab);
  const columnCount = finesOnly ? 4 : 6;

  const returningFine = returning ? daysOverdue(returning) * FINE_PER_DAY : 0;

  const confirmReturn = async () => {
    const result = await returnBook(returning.id);
    if (result.ok) {
      const msg =
        result.fine > 0
          ? `You returned "${returning.title}". Fine to settle: ${peso(result.fine)}.`
          : `You returned "${returning.title}". Thank you!`;
      setNotice({ type: "success", text: msg });
      addNotification(msg);
    } else {
      setNotice({ type: "error", text: result.message });
    }
    setReturning(null);
  };

  const cancelBorrowRequest = async (loan) => {
    setCanceling(loan.id);
    setCancelBusy(true);
    const result = await cancelRequest(loan.id);
    setNotice(
      result.ok
        ? { type: "success", text: `Cancelled your request for "${loan.title}".` }
        : { type: "error", text: result.message }
    );
    setCancelBusy(false);
    setCanceling(null);
  };

  const confirmFinePayment = async () => {
    if (!payingFine) return;
    setPaymentBusy(true);
    const result = await payFine(payingFine.id);
    if (result.ok) {
      setNotice({ type: "success", text: result.message });
      addNotification(result.message);
    } else {
      setNotice({ type: "error", text: result.message });
    }
    setPaymentBusy(false);
    setPayingFine(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{finesOnly ? "My Fines" : "My Borrowed Books"}</h1>
        <p className="text-slate-600">
          {finesOnly ? "Review fines for returned books and record demo payments." : "Track your requests, due dates and returns."}
        </p>
      </div>

      {offlineMode && (
        <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Offline mode: showing saved {finesOnly ? "fine" : "loan"} information. Demo payments are saved on this device and will sync when your connection returns.
        </p>
      )}

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-xl px-4 py-3 text-sm ${
            notice.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
          }`}
        >
          {notice.text}
        </p>
      )}

      {loadError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </p>
      )}

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        {!finesOnly && (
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
        )}

        <div className="mt-4 overflow-x-auto">
          <table className={`w-full ${finesOnly ? "min-w-[32rem]" : "min-w-[44rem]"} text-left text-sm`}>
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="rounded-l-lg px-3 py-2.5 font-medium">Book</th>
                {finesOnly ? (
                  <>
                    <th className="px-3 py-2.5 font-medium">Fine</th>
                    <th className="px-3 py-2.5 font-medium">Payment Status</th>
                  </>
                ) : (
                  <>
                    <th className="px-3 py-2.5 font-medium">Requested</th>
                    <th className="px-3 py-2.5 font-medium">Borrowed</th>
                    <th className="px-3 py-2.5 font-medium">Due Date</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                  </>
                )}
                <th className="rounded-r-lg px-3 py-2.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [0, 1, 2].map((row) => (
                  <tr key={row} className="animate-pulse">
                    <td colSpan={columnCount} className="px-3 py-5">
                      <div className="h-5 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : loadError ? (
                <tr>
                  <td colSpan={columnCount} className="px-3 py-12 text-center text-slate-500">
                    {finesOnly ? "Your fine records could not be displayed." : "Your loan records could not be displayed."}
                  </td>
                </tr>
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={columnCount} className="px-3 py-12 text-center">
                    <p className="text-slate-500">
                      {finesOnly
                        ? "You don't have any fines for returned books."
                        : loans.length === 0
                          ? "You haven't borrowed any books yet."
                          : `No ${tab.toLowerCase()} books.`}
                    </p>
                    {!finesOnly && loans.length === 0 && (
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
                  const canCancel = loan.status === "Pending";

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
                      {finesOnly ? (
                        <>
                          <td className="px-3 py-3 font-semibold text-slate-900">{peso(loan.fine)}</td>
                          <td className="px-3 py-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                loan.finePaymentPendingSync
                                  ? "bg-amber-100 text-amber-700"
                                  : loan.finePaid
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                              }`}
                            >
                              {loan.finePaymentPendingSync ? "Pending sync" : loan.finePaid ? "Paid (Demo)" : "Unpaid"}
                            </span>
                            {loan.finePaidAt && (
                              <p className="mt-1 text-xs text-slate-500">{formatDate(loan.finePaidAt)}</p>
                            )}
                          </td>
                        </>
                      ) : (
                        <>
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
                              <p className={`mt-1 text-xs ${loan.finePaid ? "text-green-700" : "text-red-600"}`}>
                                Fine: {peso(loan.fine)} · {
                                  loan.finePaymentPendingSync
                                    ? "Paid (Demo · pending sync)"
                                    : loan.finePaid
                                      ? "Paid (Demo)"
                                      : "Unpaid"
                                }
                                {loan.finePaidAt && ` on ${formatDate(loan.finePaidAt)}`}
                              </p>
                            )}
                            {status === "Pending" && (
                              <p className="mt-1 text-xs text-slate-500">Waiting for approval · You can cancel this request</p>
                            )}
                          </td>
                        </>
                      )}
                      <td className="px-3 py-3 text-right">
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => cancelBorrowRequest(loan)}
                            disabled={cancelBusy}
                            className="mr-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <XCircle className="h-4 w-4" /> {cancelBusy && canceling === loan.id ? "Cancelling…" : "Cancel request"}
                          </button>
                        )}
                        {canReturn && (
                          <button
                            type="button"
                            onClick={() => setReturning(loan)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-900"
                          >
                            <Undo2 className="h-4 w-4" /> Return
                          </button>
                        )}
                        {status === "Returned" && loan.fine > 0 && !loan.finePaid && (
                          <button
                            type="button"
                            onClick={() => setPayingFine(loan)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                          >
                            <CreditCard className="h-4 w-4" /> Pay fine (Demo)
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
      <ConfirmModal
        open={!!payingFine}
        title="Record demo payment?"
        message={
          payingFine
            ? `This will mark the ${peso(payingFine.fine)} fine for "${payingFine.title}" as paid for demonstration only. No real money will be charged.`
            : ""
        }
        confirmText={paymentBusy ? "Recording…" : "Confirm demo payment"}
        confirmDisabled={paymentBusy}
        onConfirm={confirmFinePayment}
        onCancel={() => {
          if (!paymentBusy) setPayingFine(null);
        }}
      />
    </div>
  );
}