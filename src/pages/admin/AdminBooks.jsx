import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useBookStore } from "../../store/useBookStore";
import { useAuthStore } from "../../store/useAuthStore";
import ConfirmModal from "../../components/common/ConfirmModal";
import PageSkeleton from "../../components/common/PageSkeleton";

function formatYear(y) {
  return y ? String(y) : "-";
}

export default function AdminBooks() {
  const books = useBookStore((s) => s.books);
  const fetchBooks = useBookStore((s) => s.fetchBooks);
  const addBook = useBookStore((s) => s.addBook);
  const updateBook = useBookStore((s) => s.updateBook);
  const deleteBook = useBookStore((s) => s.deleteBook);
  const user = useAuthStore((s) => s.user);
  const [searchParams] = useSearchParams();

  const [editing, setEditing] = useState(null); // book being edited or null for new
  const [form, setForm] = useState({ title: "", author: "", category: "", copies: 1, year: "", description: "" });
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchBooks()
      .catch((err) => {
        if (active) setMsg({ type: "error", text: err.response?.data?.message || "Failed to load books." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchBooks]);

  const categories = ["Technology", "Self-Help", "Fiction", "Science Fiction", "Science", "History", "Business", "Fantasy"];

  const isNew = editing === "new";
  const book = editing && editing !== "new" ? books.find((b) => b.id === editing) : null;
  const searchQuery = (searchParams.get("q") || "").trim().toLowerCase();
  const visibleBooks = books.filter((b) =>
    `${b.title} ${b.author} ${b.category}`.toLowerCase().includes(searchQuery)
  );

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title || !form.author || !form.category) {
      setMsg({ type: "error", text: "Title, author and category are required." });
      return;
    }
    try {
      if (isNew) {
        await addBook({ ...form, year: form.year ? parseInt(form.year) : null });
      } else {
        await updateBook(book.id, { ...form, year: form.year ? parseInt(form.year) : null });
      }
      setEditing(null);
      setForm({ title: "", author: "", category: "", copies: 1, year: "", description: "" });
      setMsg({ type: "success", text: isNew ? "Book added." : "Book updated." });
    } catch (err) {
      setMsg({ type: "error", text: err.message || "Failed to save book." });
    }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await deleteBook(id);
      setMsg({ type: "success", text: "Book deleted." });
    } catch (err) {
      setMsg({ type: "error", text: "Failed to delete book." });
    } finally {
      setDeleting(null);
      setPendingDelete(null);
    }
  };

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Books</h1>
          <p className="text-slate-600">Add, edit, or remove books from the catalog.</p>
        </div>
        <button
          onClick={() => { setEditing("new"); setForm({ title: "", author: "", category: "", copies: 1, year: "", description: "" }); }}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white shadow-md transition hover:bg-slate-900"
        >
          <Plus className="h-5 w-5" /> Add Book
        </button>
      </div>

      {msg && (
        <p role={msg.type === "error" ? "alert" : "status"} className={`rounded-lg px-3 py-2 text-sm ${msg.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
          {msg.text}
        </p>
      )}

      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-[720px] w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-3 py-2.5 font-medium">Title</th>
                <th className="px-3 py-2.5 font-medium">Author</th>
                <th className="px-3 py-2.5 font-medium">Category</th>
                <th className="px-3 py-2.5 font-medium">Copies</th>
                <th className="px-3 py-2.5 font-medium">Year</th>
                <th className="px-3 py-2.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleBooks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-10 text-center text-slate-500">
                    {searchQuery ? "No books match your search." : "No books in catalog."}
                  </td>
                </tr>
              ) : (
                visibleBooks.map((b) => (
                  <tr key={b.id}>
                    <td className="px-3 py-3 font-medium text-slate-900">{b.title}</td>
                    <td className="px-3 py-3 text-slate-700">{b.author}</td>
                    <td className="px-3 py-3 text-slate-700">{b.category}</td>
                    <td className="px-3 py-3 text-slate-700">{b.copies}</td>
                    <td className="px-3 py-3 text-slate-700">{formatYear(b.year)}</td>
                    <td className="px-3 py-3 text-right">
                      <button
                        onClick={() => {
                          setEditing(b.id);
                          setForm({ title: b.title, author: b.author, category: b.category, copies: b.copies, year: b.year || "", description: b.description || "" });
                        }}
                        className="mr-2 text-slate-600 hover:text-slate-900"
                        title="Edit"
                      >
                        <Edit3 className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => setPendingDelete(b)}
                        disabled={deleting === b.id}
                        className="text-slate-600 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete book?"
        message={`Are you sure you want to delete "${pendingDelete?.title}" from the catalog?`}
        confirmText={deleting === pendingDelete?.id ? "Deleting..." : "Delete"}
        confirmDisabled={deleting === pendingDelete?.id}
        onConfirm={() => pendingDelete && handleDelete(pendingDelete.id)}
        onCancel={() => {
          if (deleting === null) setPendingDelete(null);
        }}
      />

      {(editing || isNew) && (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">{isNew ? "Add New Book" : "Edit Book"}</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Title</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Author</label>
                <input
                  type="text"
                  name="author"
                  value={form.author}
                  onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Copies</label>
                <input
                  type="number"
                  name="copies"
                  value={form.copies}
                  min="1"
                  onChange={(e) => setForm((f) => ({ ...f, copies: parseInt(e.target.value) || 1 }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Year</label>
                <input
                  type="number"
                  name="year"
                  value={form.year}
                  onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Description</label>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white shadow-md transition hover:bg-slate-900"
              >
                {isNew ? "Add Book" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
