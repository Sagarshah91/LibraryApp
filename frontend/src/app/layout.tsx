import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Neighborhood Library",
  description: "Library management system",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">
        <header className="bg-indigo-700 text-white shadow-md">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-8">
            <span className="text-xl font-bold tracking-wide">📚 Neighborhood Library</span>
            <nav className="flex gap-6 text-sm font-medium">
              <Link href="/" className="hover:text-indigo-200 transition-colors">Home</Link>
              <Link href="/books" className="hover:text-indigo-200 transition-colors">Books</Link>
              <Link href="/members" className="hover:text-indigo-200 transition-colors">Members</Link>
              <Link href="/borrows" className="hover:text-indigo-200 transition-colors">Borrows</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
