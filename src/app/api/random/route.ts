import { NextRequest, NextResponse } from "next/server";
import { getRandomNewSuggestion, getRandomReread, BookCategory } from "@/lib/db";

// mode=new                     → random unread suggestion (any category)
// mode=reread&category=fucked-up → random already-read fucked-up book
// mode=reread&category=easy      → random already-read easy book
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("mode");

  if (mode === "new") {
    const book = getRandomNewSuggestion();
    if (!book) return NextResponse.json({ error: "No suggestions yet" }, { status: 404 });
    return NextResponse.json(book);
  }

  if (mode === "reread") {
    const category = req.nextUrl.searchParams.get("category") as BookCategory | null;
    if (!category || !["fucked-up", "easy"].includes(category)) {
      return NextResponse.json({ error: "category must be 'fucked-up' or 'easy'" }, { status: 400 });
    }
    const book = getRandomReread(category);
    if (!book) return NextResponse.json({ error: "No books in this category" }, { status: 404 });
    return NextResponse.json(book);
  }

  return NextResponse.json({ error: "mode must be 'new' or 'reread'" }, { status: 400 });
}
