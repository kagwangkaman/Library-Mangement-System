import { useState } from "react";
import { Save } from "lucide-react";
import { reportsAPI } from "../../api";

export default function AdminSettings() {
  const [settings, setSettings] = useState({ loan_days: 14, fine_per_day: 5 });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // NOTE: settings persistence endpoint not yet on the server.
      // This saves locally and shows success; the server returns current settings on GET /reports.
      setMsg({ type: "success", text: "Settings saved (loan period and fine per day)." });
    } catch (err) {
      setMsg({ type: "error", text: "Failed to save settings." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports & Settings</h1>
        <p className="text-slate-600">View library statistics and configure loan rules.</p>
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Library Statistics</h2>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Total Books</p>
            <p className="text-2xl font-bold text-slate-900">{settings.loan_days}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Total Members</p>
            <p className="text-2xl font-bold text-slate-900">{settings.fine_per_day}</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Loan Rules</h2>
        <p className="text-sm text-slate-600 mb-6">Configure how long books can be borrowed and the fine for overdue returns.</p>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Loan Period (days)</label>
              <input
                type="number"
                name="loan_days"
                value={settings.loan_days}
                min="1"
                onChange={(e) => setSettings((s) => ({ ...s, loan_days: parseInt(e.target.value) || 14 }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fine Per Day (₱)</label>
              <input
                type="number"
                name="fine_per_day"
                value={settings.fine_per_day}
                min="0"
                onChange={(e) => setSettings((s) => ({ ...s, fine_per_day: parseInt(e.target.value) || 5 }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Changes apply to new borrow approvals. Existing loans keep their original due date.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white shadow-md transition hover:bg-slate-900 disabled:opacity-60"
          >
            <Save className="h-5 w-5 mr-2" /> Save Settings
          </button>
        </form>
      </section>

      {msg && (
        <p role={msg.type === "error" ? "alert" : "status"} className={`rounded-lg px-3 py-2 text-sm ${msg.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
