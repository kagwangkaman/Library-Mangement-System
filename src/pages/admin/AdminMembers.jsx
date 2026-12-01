import { useEffect, useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { usersAPI } from "../../api";
import { useAuthStore } from "../../store/useAuthStore";

export default function AdminMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      const result = await usersAPI.list();
      setMembers(result.data);
    } catch (err) {
      setMsg({ type: "error", text: "Failed to load members." });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRole = async (id, currentRole) => {
    const newRole = currentRole === "admin" ? "member" : "admin";
    try {
      await usersAPI.updateRole(id, newRole);
      setMembers((m) => m.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
      setMsg({ type: "success", text: `Role updated to ${newRole}.` });
    } catch (err) {
      setMsg({ type: "error", text: "Failed to update role." });
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setMsg({ type: "error", text: "Please fill in all fields." });
      return;
    }
    setAdding(true);
    try {
      // Use the auth register endpoint via a direct fetch since usersAPI doesn't expose register
      const { authAPI } = await import("../../api/auth");
      const result = await authAPI.register({ name: form.name, email: form.email, password: form.password });
      if (result.data.ok) {
        setForm({ name: "", email: "", password: "" });
        setAdding(false);
        await loadMembers();
        setMsg({ type: "success", text: "Member added." });
      } else {
        setAdding(false);
        setMsg({ type: "error", text: result.data.message || "Failed to add member." });
      }
    } catch (err) {
      setAdding(false);
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to add member." });
    }
  };

  if (loading) {
    return (
      <div className="py-10 text-center">
        <p className="text-slate-500">Loading members...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Members</h1>
          <p className="text-slate-600">View members and change roles (admin/member).</p>
        </div>
        <button
          onClick={() => (setAdding(!adding))}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white shadow-md transition hover:bg-slate-900"
        >
          <UserPlus className="h-5 w-5" /> Add Member
        </button>
      </div>

      {msg && (
        <p role={msg.type === "error" ? "alert" : "status"} className={`rounded-lg px-3 py-2 text-sm ${msg.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
          {msg.text}
        </p>
      )}

      {adding && (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Add New Member</h2>
          <form onSubmit={handleAddMember} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Password (min 8 chars)</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white shadow-md transition hover:bg-slate-900">
                Add Member
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-3 py-2.5 font-medium">Name</th>
                <th className="px-3 py-2.5 font-medium">Email</th>
                <th className="px-3 py-2.5 font-medium">Role</th>
                <th className="px-3 py-2.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-10 text-center text-slate-500">
                    No members found.
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-3 font-medium text-slate-900">{m.name}</td>
                    <td className="px-3 py-3 text-slate-700">{m.email}</td>
                    <td className="px-3 py-3 text-slate-700">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        m.role === "admin" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-700"
                      }`}>
                        {m.role}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        onClick={() => handleToggleRole(m.id, m.role)}
                        className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-900"
                      >
                        Make {m.role === "admin" ? "Member" : "Admin"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
