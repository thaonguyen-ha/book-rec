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
  status: "suggestion" | "read";
  semester: string | null;
}

type Mode = "new" | "reread-fucked-up" | "reread-easy";
type PickState = "idle" | "loading" | "found" | "empty";

const OPTIONS: {
  mode: Mode;
  emoji: string;
  label: string;
  sublabel: string;
  activeColors: string;
  hoverColors: string;
  resultColors: string;
}[] = [
  {
    mode: "new",
    emoji: "✨",
    label: "I want to read something new",
    sublabel: "Pick from the suggestion list",
    activeColors: "border-violet-500 bg-violet-50 dark:bg-violet-950/30",
    hoverColors: "hover:border-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-950/20",
    resultColors: "border-violet-200 bg-violet-50 dark:border-violet-800 dark:bg-violet-950/30",
  },
  {
    mode: "reread-fucked-up",
    emoji: "🔥",
    label: "I want to get f*cked again",
    sublabel: "Revisit a previous gut-punch",
    activeColors: "border-red-500 bg-red-50 dark:bg-red-950/30",
    hoverColors: "hover:border-red-400 hover:bg-red-50/50 dark:hover:bg-red-950/20",
    resultColors: "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30",
  },
  {
    mode: "reread-easy",
    emoji: "🌿",
    label: "I want an easy re-read",
    sublabel: "Something comforting you've loved before",
    activeColors: "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
    hoverColors: "hover:border-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20",
    resultColors: "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30",
  },
];

function apiParams(mode: Mode): string {
  if (mode === "new") return "mode=new";
  if (mode === "reread-fucked-up") return "mode=reread&category=fucked-up";
  return "mode=reread&category=easy";
}

export default function Home() {
  const [pick, setPick] = useState<Book | null>(null);
  const [state, setState] = useState<PickState>("idle");
  const [activeMode, setActiveMode] = useState<Mode | null>(null);

  async function handlePick(mode: Mode) {
    setState("loading");
    setActiveMode(mode);
    setPick(null);
    const res = await fetch(`/api/random?${apiParams(mode)}`);
    if (res.ok) {
      setPick(await res.json());
      setState("found");
    } else {
      setState("empty");
    }
  }

  const activeOption = OPTIONS.find((o) => o.mode === activeMode);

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

      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-10">
        <div className="space-y-3">
          <p className="text-sm font-medium tracking-widest text-zinc-400 uppercase">Book Club</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
            What&rsquo;s the vibe tonight?
          </h1>
        </div>

        {/* Three options */}
        <div className="flex flex-col gap-3 w-full max-w-md">
          {OPTIONS.map((opt) => {
            const isActive = activeMode === opt.mode && state !== "idle";
            return (
              <button
                key={opt.mode}
                onClick={() => handlePick(opt.mode)}
                disabled={state === "loading"}
                className={`rounded-2xl border-2 px-6 py-5 text-left transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed ${
                  isActive ? opt.activeColors : `border-zinc-200 dark:border-zinc-800 ${opt.hoverColors}`
                }`}
              >
                <span className="text-xl mr-2">{opt.emoji}</span>
                <span className="font-semibold text-zinc-900 dark:text-white">{opt.label}</span>
                <p className="text-sm text-zinc-500 mt-1 ml-8">{opt.sublabel}</p>
              </button>
            );
          })}
        </div>

        {/* Result */}
        {state === "loading" && (
          <p className="text-zinc-400 text-sm animate-pulse">Finding something for you…</p>
        )}

        {state === "empty" && (
          <p className="text-zinc-400 text-sm">
            Nothing here yet.{" "}
            {activeMode === "new" && (
              <Link href="/add" className="underline hover:text-zinc-600">Add a suggestion?</Link>
            )}
          </p>
        )}

        {state === "found" && pick && activeOption && (
          <div className={`w-full max-w-md rounded-2xl border-2 p-6 flex gap-5 items-start text-left ${activeOption.resultColors}`}>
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
                {activeMode === "new" ? "Next read" : "Tonight's pick"}
              </p>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white leading-tight">{pick.title}</h2>
              {pick.author && (
                <p className="text-sm text-zinc-500 mt-0.5">by {pick.author}</p>
              )}
              {pick.semester && (
                <p className="text-sm text-zinc-400 mt-1">Read in {pick.semester}</p>
              )}
              {pick.suggested_by && (
                <p className="text-sm text-zinc-400 mt-1">Suggested by {pick.suggested_by}</p>
              )}
              {pick.notes && (
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 italic">&ldquo;{pick.notes}&rdquo;</p>
              )}
              <button
                onClick={() => handlePick(activeMode!)}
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
