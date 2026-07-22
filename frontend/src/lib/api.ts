const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Books ──────────────────────────────────────────────
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  genre?: string;
  published_year?: number;
  total_copies: number;
  available_copies: number;
  created_at: string;
  updated_at: string;
}

export const getBooks = () => apiFetch<Book[]>("/books");
export const getBook = (id: number) => apiFetch<Book>(`/books/${id}`);
export const createBook = (data: Partial<Book>) =>
  apiFetch<Book>("/books", { method: "POST", body: JSON.stringify(data) });
export const updateBook = (id: number, data: Partial<Book>) =>
  apiFetch<Book>(`/books/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteBook = (id: number) =>
  apiFetch<void>(`/books/${id}`, { method: "DELETE" });

// ── Members ────────────────────────────────────────────
export interface Member {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  membership_date?: string;
  created_at: string;
  updated_at: string;
}

export const getMembers = () => apiFetch<Member[]>("/members");
export const getMember = (id: number) => apiFetch<Member>(`/members/${id}`);
export const createMember = (data: Partial<Member>) =>
  apiFetch<Member>("/members", { method: "POST", body: JSON.stringify(data) });
export const updateMember = (id: number, data: Partial<Member>) =>
  apiFetch<Member>(`/members/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteMember = (id: number) =>
  apiFetch<void>(`/members/${id}`, { method: "DELETE" });

// ── Borrows ────────────────────────────────────────────
export interface BorrowRecord {
  id: number;
  book_id: number;
  member_id: number;
  borrowed_at: string;
  returned_at?: string;
  created_at: string;
  book?: Book;
  member?: Member;
}

export const getBorrows = (params?: {
  member_id?: number;
  book_id?: number;
  active_only?: boolean;
}) => {
  const qs = new URLSearchParams();
  if (params?.member_id) qs.set("member_id", String(params.member_id));
  if (params?.book_id) qs.set("book_id", String(params.book_id));
  if (params?.active_only) qs.set("active_only", "true");
  return apiFetch<BorrowRecord[]>(`/borrows?${qs}`);
};

export const borrowBook = (book_id: number, member_id: number) =>
  apiFetch<BorrowRecord>("/borrows", {
    method: "POST",
    body: JSON.stringify({ book_id, member_id }),
  });

export const returnBook = (borrow_id: number) =>
  apiFetch<BorrowRecord>(`/borrows/${borrow_id}/return`, { method: "POST" });
