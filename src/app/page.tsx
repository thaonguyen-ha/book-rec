"use client";

import { useState, useRef } from "react";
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
  status: "suggestion" | "read";
  semester: string | null;
}

type Intent = "new" | "revisit";
type Category = "fucked-up" | "easy";
type Phase = "step1" | "step2" | "result";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("step1");
  const [intent, setIntent] = useState<Intent | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [pick, setPick] = useState<Book | null>(null);
  const [empty, setEmpty] = useState(false);
  const [visible, setVisible] = useState(true);
  const transitioning = useRef(false);

  function fadeTransition(fn: () => void) {
    if (transitioning.current) return;
    transitioning.current = true;
    setVisible(false);
    setTimeout(() => {
      fn();
      setVisible(true);
      transitioning.current = false;
    }, 280);
  }

  function selectIntent(i: Intent) {
    fadeTransition(() => {
      setIntent(i);
      setPhase("step2");
    });
  }

  async function selectCategory(cat: Category) {
    setEmpty(false);
    const res = await fetch(
      `/api/random?mode=${intent === "new" ? "new" : "reread"}&category=${cat}`
    );
    const data = res.ok ? await res.json() : null;
    fadeTransition(() => {
      setCategory(cat);
      setPick(data);
      setEmpty(!data);
      setPhase("result");
    });
  }

  async function pickAgain() {
    const res = await fetch(
      `/api/random?mode=${intent === "new" ? "new" : "reread"}&category=${category}`
    );
    const data = res.ok ? await res.json() : null;
    fadeTransition(() => {
      setPick(data);
      setEmpty(!data);
    });
  }

  function startOver() {
    fadeTransition(() => {
      setPhase("step1");
      setIntent(null);
      setCategory(null);
      setPick(null);
      setEmpty(false);
    });
  }

  const resultAccent =
    category === "fucked-up"
      ? "border-red-200 dark:border-red-900"
      : "border-emerald-200 dark:border-emerald-900";

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col">
      <nav className="flex justify-end gap-6 px-8 py-5">
        <Link href="/add" className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
          + Add book
        </Link>
        <Link href="/library" className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
          Library
        </Link>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-6">
        {/* Animated container */}
        <div
          className="w-full max-w-lg flex flex-col items-center gap-10 text-center"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(10px)",
            transition: "opacity 0.28s ease, transform 0.28s ease",
          }}
        >
          {/* ── Step 1 ── */}
          {phase === "step1" && (
            <>
              <div className="space-y-2">
                <p className="text-xs tracking-widest uppercase text-zinc-400">Book Club</p>
                <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  What are you looking for?
                </h1>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full">
                {(
                  [
                    { intent: "new" as Intent, label: "I want a new read", sub: "Pick from the suggestion list" },
                    { intent: "revisit" as Intent, label: "I want to revisit a previous choice", sub: "Something you've read before" },
                  ] as const
                ).map(({ intent: i, label, sub }) => (
                  <button
                    key={i}
                    onClick={() => selectIntent(i)}
                    className="flex-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-6 py-7 text-left hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all duration-200"
                  >
                    <p className="font-semibold text-zinc-900 dark:text-white text-base leading-snug">{label}</p>
                    <p className="text-sm text-zinc-400 mt-1.5">{sub}</p>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* ── Step 2 ── */}
          {phase === "step2" && (
            <>
              <div className="space-y-2">
                <p className="text-xs tracking-widest uppercase text-zinc-400">
                  {intent === "new" ? "New read" : "Revisiting"}
                </p>
                <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  What kind of book?
                </h1>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <button
                  onClick={() => selectCategory("fucked-up")}
                  className="flex-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-6 py-7 text-left hover:border-red-300 dark:hover:border-red-800 hover:bg-red-50/50 dark:hover:bg-red-950/20 transition-all duration-200"
                >
                  <p className="font-semibold text-zinc-900 dark:text-white text-base leading-snug">
                    I want a f*cked up book
                  </p>
                  <p className="text-sm text-zinc-400 mt-1.5">
                    {intent === "new" ? "Dark, challenging, unforgettable" : "Revisit something that wrecked you"}
                  </p>
                </button>

                <button
                  onClick={() => selectCategory("easy")}
                  className="flex-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-6 py-7 text-left hover:border-emerald-300 dark:hover:border-emerald-800 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-all duration-200"
                >
                  <p className="font-semibold text-zinc-900 dark:text-white text-base leading-snug">
                    I want an easy read
                  </p>
                  <p className="text-sm text-zinc-400 mt-1.5">
                    {intent === "new" ? "Light, fun, something breezy" : "Revisit something comforting"}
                  </p>
                </button>
              </div>

              <button onClick={startOver} className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
                ← Start over
              </button>
            </>
          )}

          {/* ── Result ── */}
          {phase === "result" && (
            <>
              {empty ? (
                <div className="space-y-4">
                  <p className="text-zinc-500">Nothing here yet.</p>
                  {intent === "new" && (
                    <Link href="/add" className="text-sm underline text-zinc-400 hover:text-zinc-600">
                      Add a suggestion?
                    </Link>
                  )}
                </div>
              ) : pick ? (
                <div className={`w-full rounded-2xl border-2 ${resultAccent} bg-white dark:bg-zinc-900 p-6 flex gap-5 items-start text-left`}>
                  {pick.cover_url && (
                    <Image
                      src={pick.cover_url}
                      alt={`Cover of ${pick.title}`}
                      width={76}
                      height={114}
                      className="rounded-lg object-cover shadow-md shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs tracking-widest uppercase text-zinc-400 mb-2">
                      {intent === "new" ? "Next read" : "Tonight's pick"}
                    </p>
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-white leading-tight">
                      {pick.title}
                    </h2>
                    {pick.author && (
                      <p className="text-sm text-zinc-500 mt-1">by {pick.author}</p>
                    )}
                    {pick.semester && (
                      <p className="text-sm text-zinc-400 mt-2">Read in {pick.semester}</p>
                    )}
                    {pick.suggested_by && (
                      <p className="text-sm text-zinc-400 mt-1">Suggested by {pick.suggested_by}</p>
                    )}
                    {pick.notes && (
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 italic">
                        &ldquo;{pick.notes}&rdquo;
                      </p>
                    )}
                    <div className="flex gap-4 mt-4">
                      <button
                        onClick={pickAgain}
                        className="text-xs text-zinc-400 hover:text-zinc-600 underline transition-colors"
                      >
                        Pick again
                      </button>
                      <button
                        onClick={startOver}
                        className="text-xs text-zinc-400 hover:text-zinc-600 underline transition-colors"
                      >
                        Start over
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
