"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const SESSION_KEY = "bc_unlocked";

export default function AddPage() {
  const router = useRouter();
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [pwError, setPwError] = useState(false);
  const [checking, setChecking] = useState(false);
  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "fucked-up" as "fucked-up" | "easy",
    suggested_by: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === "1") setUnlocked(true);
  }, []);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setChecking(true);
    setPwError(false);
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setChecking(false);
    if (res.ok) {
      sessionStorage.setItem(SESSION_KEY, "1");
      setUnlocked(true);
    } else {
      setPwError(true);
      setPassword("");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await fetch("/api/books", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-add-password": password || sessionStorage.getItem(SESSION_KEY) || "",
      },
      body: JSON.stringify({ ...form, status: "suggestion" }),
    });
    setSubmitting(false);
    setDone(true);
    setTimeout(() => router.push("/"), 1200);
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col">
        <nav className="flex items-center justify-between px-8 py-5">
          <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
            ← Back
          </Link>
        </nav>
        <main className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="w-full max-w-sm space-y-6">
            <div>
              <p className="text-sm font-medium tracking-widest text-zinc-400 uppercase mb-2">Members only</p>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Enter password</h1>
            </div>
            <form onSubmit={handleUnlock} className="space-y-4">
              <input
                type="password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400 bg-white dark:bg-zinc-900 placeholder:text-zinc-300 dark:placeholder:text-zinc-600 ${
                  pwError
                    ? "border-red-400 dark:border-red-700"
                    : "border-zinc-200 dark:border-zinc-700"
                }`}
              />
              {pwError && (
                <p className="text-sm text-red-500">Incorrect password.</p>
              )}
              <button
                type="submit"
                disabled={checking || !password}
                className="w-full rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 py-3 text-sm font-semibold hover:opacity-80 transition-opacity disabled:opacity-50"
              >
                {checking ? "Checking…" : "Unlock"}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col">
      <nav className="flex items-center justify-between px-8 py-5">
        <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
          ← Back
        </Link>
        <Link href="/library" className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
          Library
        </Link>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-8">
          <div>
            <p className="text-sm font-medium tracking-widest text-zinc-400 uppercase mb-2">Suggest a book</p>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              What should we read?
            </h1>
          </div>

          {done ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 p-6 text-center">
              <p className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">Added!</p>
              <p className="text-sm text-zinc-500 mt-1">Redirecting you home…</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Category toggle */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["easy", "fucked-up"] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setForm({ ...form, category: cat })}
                      className={`rounded-xl border-2 px-4 py-3 text-sm font-medium transition-all ${
                        form.category === cat
                          ? cat === "easy"
                            ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                            : "border-red-500 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                          : "border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:border-zinc-300"
                      }`}
                    >
                      {cat === "easy" ? "Easy Read" : "F*cked Up"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Title <span className="text-red-400">*</span>
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Blood Meridian"
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
                />
              </div>

              {/* Author */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Author
                </label>
                <input
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  placeholder="e.g. Cormac McCarthy"
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
                />
              </div>

              {/* Suggested by */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Suggested by
                </label>
                <input
                  value={form.suggested_by}
                  onChange={(e) => setForm({ ...form, suggested_by: e.target.value })}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Notes
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Why should we read it?"
                  rows={3}
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400 resize-none placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 py-3 text-sm font-semibold hover:opacity-80 transition-opacity disabled:opacity-50"
              >
                {submitting ? "Adding…" : "Add suggestion"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
