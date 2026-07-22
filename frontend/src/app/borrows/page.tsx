"use client";
import { useState, useEffect, useCallback } from "react";
import {
  getBorrows, borrowBook, returnBook,
  getBooks, getMembers,
  BorrowRecord, Book, Member,
} from "@/lib/api";

export default function BorrowsPage() {
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeOnly, setActiveOnly] = useState(false);
  const [filterMember, setFilterMember] = useState("");

  // New borrow form
  const [showForm, setShowForm] = useState(false);
  const [selBook, setSelBook] = useState("");
  const [selMember, setSelMember] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params: { member_id?: number; active_only?: boolean } = {};
      if (activeOnly) params.active_only = true;
      if (filterMember) params.member_id = Number(filterMember);
      const [b, bks, mbs] = await Promise.all([getBorrows(params), getBooks(), getMembers()]);
      setBorrows(b);
      setBooks(bks);
      setMembers(mbs);
    } catch (e: unknown) { setError(String(e)); }
    finally { setLoading(false); }
  }, [activeOnly, filterMember]);

  useEffect(() => { load(); }, [load]);

  const handleBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await borrowBook(Number(selBook), Number(selMember));
      setShowForm(false);
      setSelBook(""); setSelMember("");
      load();
    } catch (e: unknown) { setError(String(e)); }
  };

  const handleReturn = async (id: number) => {
    if (!confirm("Mark this book as returned?")) return;
    try { await returnBook(id); load(); } catch (e: unknown) { setError(String(e)); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Borrowing Records</h2>
        <button onClick={() => setShowForm(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium">
          + Borrow a Book
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <input type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} className="rounded" />
          Active borrows only
        </label>
        <select value={filterMember} onChange={(e) => setFilterMember(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
          <option value="">All members</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* Borrow form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Borrow a Book</h3>
            <form onSubmit={handleBorrow} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Book*</label>
                <select required value={selBook} onChange={(e) => setSelBook(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                  <option value="">Select a book…</option>
                  {books.filter((b) => b.available_copies > 0).map((b) => (
                    <option key={b.id} value={b.id}>{b.title} ({b.available_copies} available)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Member*</label>
                <select required value={selMember} onChange={(e) => setSelMember(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                  <option value="">Select a member…</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors">
                  Confirm Borrow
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
      ) : borrows.length === 0 ? (
        <div className="text-center py-16 text-gray-400">No records found.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>{["Book", "Member", "Borrowed At", "Returned At", "Status", "Action"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {borrows.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{r.book?.title ?? `#${r.book_id}`}</td>
                  <td className="px-4 py-3 text-gray-600">{r.member?.name ?? `#${r.member_id}`}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(r.borrowed_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-gray-500">{r.returned_at ? new Date(r.returned_at).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.returned_at ? "bg-gray-100 text-gray-500" : "bg-amber-100 text-amber-700"}`}>
                      {r.returned_at ? "Returned" : "Borrowed"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {!r.returned_at && (
                      <button onClick={() => handleReturn(r.id)} className="text-green-600 hover:underline text-xs font-medium">
                        Return
                      </button>
                    )}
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
