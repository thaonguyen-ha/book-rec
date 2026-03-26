"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface Book {
  id: number;
  title: string;
  author: string | null;
  suggested_by: string | null;
  notes: string | null;
  cover_url: string | null;
  category: "fucked-up" | "easy";
}

type PickState = "idle" | "loading" | "found" | "empty";

export default function Home() {
  const [pick, setPick] = useState<Book | null>(null);
  const [state, setState] = useState<PickState>("idle");
  const [activeCategory, setActiveCategory] = useState<"fucked-up" | "easy" | null>(null);

  async function handlePick(category: "fucked-up" | "easy") {
    setState("loading");
    setActiveCategory(category);
    setPick(null);
    const res = await fetch(`/api/random?category=${category}`);
    if (res.ok) {
      setPick(await res.json());
      setState("found");
    } else {
      setState("empty");
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col">
      {/* Nav */}
      <nav className="flex justify-end gap-6 px-8 py-5">
        <Link href="/add" className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
          + Add book
        </Link>
        <Link href="/library" className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
          Library
        </Link>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-12">
        <div className="space-y-3">
          <p className="text-sm font-medium tracking-widest text-zinc-400 uppercase">Book Club</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
            I&rsquo;m bored.<br />What should I read?
          </h1>
        </div>

        {/* Choice buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-lg">
          <button
            onClick={() => handlePick("easy")}
            disabled={state === "loading"}
            className={`flex-1 rounded-2xl border-2 px-6 py-8 text-left transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed ${
              activeCategory === "easy" && state !== "idle"
                ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
                : "border-zinc-200 dark:border-zinc-800 hover:border-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20"
            }`}
          >
            <div className="text-2xl mb-2">🌿</div>
            <div className="font-semibold text-zinc-900 dark:text-white text-lg">Easy read</div>
            <div className="text-sm text-zinc-500 mt-1">Something breezy & fun</div>
          </button>

          <button
            onClick={() => handlePick("fucked-up")}
            disabled={state === "loading"}
            className={`flex-1 rounded-2xl border-2 px-6 py-8 text-left transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed ${
              activeCategory === "fucked-up" && state !== "idle"
                ? "border-red-500 bg-red-50 dark:bg-red-950/30"
                : "border-zinc-200 dark:border-zinc-800 hover:border-red-400 hover:bg-red-50/50 dark:hover:bg-red-950/20"
            }`}
          >
            <div className="text-2xl mb-2">🔥</div>
            <div className="font-semibold text-zinc-900 dark:text-white text-lg">I want to get f*cked up</div>
            <div className="text-sm text-zinc-500 mt-1">Something brutal & unforgettable</div>
          </button>
        </div>

        {/* Result */}
        {state === "loading" && (
          <p className="text-zinc-400 text-sm animate-pulse">Picking something for you…</p>
        )}

        {state === "empty" && (
          <p className="text-zinc-400 text-sm">
            No suggestions in this category yet.{" "}
            <Link href="/add" className="underline hover:text-zinc-600">Add one?</Link>
          </p>
        )}

        {state === "found" && pick && (
          <div
            className={`w-full max-w-lg rounded-2xl border-2 p-6 flex gap-5 items-start text-left ${
              activeCategory === "easy"
                ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
                : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30"
            }`}
          >
            {pick.cover_url && (
              <Image
                src={pick.cover_url}
                alt={`Cover of ${pick.title}`}
                width={72}
                height={108}
                className="rounded-lg object-cover shadow-md shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold tracking-widest uppercase text-zinc-400 mb-1">
                Tonight&rsquo;s pick
              </p>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white leading-tight">{pick.title}</h2>
              {pick.author && (
                <p className="text-sm text-zinc-500 mt-0.5">by {pick.author}</p>
              )}
              {pick.suggested_by && (
                <p className="text-sm text-zinc-400 mt-2">Suggested by {pick.suggested_by}</p>
              )}
              {pick.notes && (
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 italic">&ldquo;{pick.notes}&rdquo;</p>
              )}
              <button
                onClick={() => handlePick(activeCategory!)}
                className="mt-4 text-xs text-zinc-400 hover:text-zinc-600 underline"
              >
                Pick again
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
