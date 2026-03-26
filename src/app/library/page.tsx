"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

interface Book {
  id: number;
  title: string;
  author: string | null;
  category: "fucked-up" | "easy";
  status: "suggestion" | "read";
  suggested_by: string | null;
  notes: string | null;
  read_date: string | null;
  semester: string | null;
  cover_url: string | null;
}

type Filter = "all" | "fucked-up" | "easy" | "suggestion" | "read";
type Sort = "added" | "alpha";

const CATEGORY_BADGE: Record<string, string> = {
  "fucked-up": "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400",
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400",
};

const STATUS_BADGE: Record<string, string> = {
  read: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  suggestion: "bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-400",
};

export default function LibraryPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("added");
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState<string | null>(null);

  function loadBooks() {
    fetch("/api/books").then((r) => r.json()).then(setBooks);
  }

  useEffect(() => { loadBooks(); }, []);

  async function handleRefreshCovers() {
    setRefreshing(true);
    setRefreshMsg(null);
    try {
      const res = await fetch("/api/covers/refresh", { method: "POST" });
      const data = await res.json();
      setRefreshMsg(
        data.updated === 0
          ? "All covers are already up to date."
          : `Updated ${data.updated} of ${data.total} missing cover${data.total !== 1 ? "s" : ""}.`
      );
      if (data.updated > 0) loadBooks();
    } catch {
      setRefreshMsg("Something went wrong — try again.");
    } finally {
      setRefreshing(false);
    }
  }

  const filtered = books
    .filter((b) => {
      if (filter === "all") return true;
      if (filter === "fucked-up") return b.category === "fucked-up";
      if (filter === "easy") return b.category === "easy";
      if (filter === "suggestion") return b.status === "suggestion";
      if (filter === "read") return b.status === "read";
      return true;
    })
    .sort((a, b) =>
      sort === "alpha" ? a.title.localeCompare(b.title) : 0
    );

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "read", label: "Read" },
    { key: "suggestion", label: "Suggestions" },
    { key: "fucked-up", label: "F*cked Up" },
    { key: "easy", label: "Easy Read" },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-zinc-100 dark:border-zinc-800">
        <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
          ← Home
        </Link>
        <Link href="/add" className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
          + Add book
        </Link>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-sm font-medium tracking-widest text-zinc-400 uppercase mb-1">Book Club</p>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Library</h1>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <p className="text-sm text-zinc-400">{filtered.length} books</p>
            <button
              onClick={handleRefreshCovers}
              disabled={refreshing}
              className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors disabled:opacity-40"
            >
              {refreshing ? "Fetching covers…" : "Refresh covers"}
            </button>
            {refreshMsg && (
              <p className="text-xs text-zinc-400">{refreshMsg}</p>
            )}
          </div>
        </div>

        {/* Filters + Sort */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
        <div className="flex gap-2 flex-wrap">
          {filters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                filter === key
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

          {/* Sort */}
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-zinc-400 mr-1">Sort:</span>
            {([["added", "Date added"], ["alpha", "A–Z"]] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSort(key)}
                className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                  sort === key
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                    : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-zinc-100 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="text-left px-4 py-3 font-medium text-zinc-500 w-12"></th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">Title</th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 hidden sm:table-cell">Author</th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">Category</th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 hidden md:table-cell">Status</th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 hidden lg:table-cell">Semester</th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 hidden lg:table-cell">Suggested by</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-zinc-400">
                    No books here yet.
                  </td>
                </tr>
              )}
              {filtered.map((book, i) => (
                <tr
                  key={book.id}
                  className={`border-b border-zinc-100 dark:border-zinc-800 last:border-0 ${
                    i % 2 === 0 ? "" : "bg-zinc-50/50 dark:bg-zinc-900/20"
                  }`}
                >
                  {/* Cover */}
                  <td className="px-4 py-3">
                    {book.cover_url ? (
                      <Image
                        src={book.cover_url}
                        alt={`Cover of ${book.title}`}
                        width={32}
                        height={48}
                        className="rounded object-cover shadow-sm"
                      />
                    ) : (
                      <div className="w-8 h-12 rounded bg-zinc-100 dark:bg-zinc-800" />
                    )}
                  </td>

                  {/* Title */}
                  <td className="px-4 py-3">
                    <p className="font-medium text-zinc-900 dark:text-white">{book.title}</p>
                    {book.notes && (
                      <p className="text-xs text-zinc-400 mt-0.5 italic line-clamp-1">{book.notes}</p>
                    )}
                    {/* Author on small screens */}
                    <p className="text-xs text-zinc-500 mt-0.5 sm:hidden">{book.author}</p>
                  </td>

                  {/* Author */}
                  <td className="px-4 py-3 text-zinc-500 hidden sm:table-cell">{book.author ?? "—"}</td>

                  {/* Category */}
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE[book.category]}`}>
                      {book.category === "fucked-up" ? "F*cked Up" : "Easy Read"}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[book.status]}`}>
                      {book.status === "read" ? "Read" : "Suggestion"}
                    </span>
                  </td>

                  {/* Semester */}
                  <td className="px-4 py-3 text-zinc-500 hidden lg:table-cell">
                    {book.semester ?? <span className="text-zinc-300 dark:text-zinc-700">—</span>}
                  </td>

                  {/* Suggested by */}
                  <td className="px-4 py-3 text-zinc-500 hidden lg:table-cell">
                    {book.suggested_by ?? <span className="text-zinc-300 dark:text-zinc-700">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
