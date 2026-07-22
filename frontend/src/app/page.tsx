import Link from "next/link";

export default function HomePage() {
  return (
    <div className="text-center mt-16">
      <h1 className="text-4xl font-bold text-indigo-700 mb-4">Welcome to the Neighborhood Library</h1>
      <p className="text-gray-500 mb-12 text-lg">Manage your books, members, and lending operations.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
        {[
          { href: "/books", label: "📖 Books", desc: "Browse, add, and manage the book catalog" },
          { href: "/members", label: "👤 Members", desc: "Register and manage library members" },
          { href: "/borrows", label: "🔄 Borrows", desc: "Track book borrowing and returns" },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="block rounded-xl border border-gray-200 bg-white p-8 shadow-sm hover:shadow-md hover:border-indigo-400 transition-all"
          >
            <div className="text-3xl mb-3">{card.label.split(" ")[0]}</div>
            <div className="font-semibold text-gray-800 text-lg">{card.label.split(" ").slice(1).join(" ")}</div>
            <div className="text-gray-500 text-sm mt-2">{card.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
