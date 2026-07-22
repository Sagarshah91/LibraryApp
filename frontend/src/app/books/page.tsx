"use client";
import { useState, useEffect, useCallback } from "react";
import { getBooks, createBook, updateBook, deleteBook, Book } from "@/lib/api";

const EMPTY_FORM = { title: "", author: "", isbn: "", genre: "", published_year: "", total_copies: 1 };

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState<Book | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { setBooks(await getBooks()); } catch (e: unknown) { setError(String(e)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (b: Book) => {
    setEditing(b);
    setForm({ title: b.title, author: b.author, isbn: b.isbn ?? "", genre: b.genre ?? "",
      published_year: b.published_year ? String(b.published_year) : "", total_copies: b.total_copies });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const payload = {
      title: form.title, author: form.author,
      isbn: form.isbn || undefined, genre: form.genre || undefined,
      published_year: form.published_year ? Number(form.published_year) : undefined,
      total_copies: Number(form.total_copies),
    };
    try {
      if (editing) await updateBook(editing.id, payload);
      else await createBook(payload);
      setShowForm(false);
      load();
    } catch (e: unknown) { setError(String(e)); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this book?")) return;
    try { await deleteBook(id); load(); } catch (e: unknown) { setError(String(e)); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Books</h2>
        <button onClick={openAdd} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium">
          + Add Book
        </button>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">{editing ? "Edit Book" : "Add Book"}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              {[["Title*", "title"], ["Author*", "author"], ["ISBN", "isbn"], ["Genre", "genre"]].map(([label, key]) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                  <input required={label.includes("*")} value={(form as Record<string, unknown>)[key] as string}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Published Year</label>
                  <input type="number" value={form.published_year}
                    onChange={(e) => setForm({ ...form, published_year: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Total Copies*</label>
                  <input required type="number" min={1} value={form.total_copies}
                    onChange={(e) => setForm({ ...form, total_copies: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors">
                  {editing ? "Save Changes" : "Add Book"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-gray-300 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : books.length === 0 ? (
        <div className="text-center py-16 text-gray-400">No books yet. Add one!</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>{["Title", "Author", "Genre", "Year", "Copies", "Available", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {books.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{b.title}</td>
                  <td className="px-4 py-3 text-gray-600">{b.author}</td>
                  <td className="px-4 py-3 text-gray-500">{b.genre ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-500">{b.published_year ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{b.total_copies}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${b.available_copies > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {b.available_copies}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <button onClick={() => openEdit(b)} className="text-indigo-600 hover:underline text-xs">Edit</button>
                    <button onClick={() => handleDelete(b.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
