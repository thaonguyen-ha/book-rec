import { NextRequest, NextResponse } from "next/server";
import { getRandomNewSuggestion, getRandomReread, BookCategory } from "@/lib/db";

// mode=new&category=fucked-up|easy    → random unread suggestion by category
// mode=reread&category=fucked-up|easy → random already-read book by category
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("mode");
  const category = req.nextUrl.searchParams.get("category") as BookCategory | null;

  if (!category || !["fucked-up", "easy"].includes(category)) {
    return NextResponse.json({ error: "category must be 'fucked-up' or 'easy'" }, { status: 400 });
  }

  if (mode === "new") {
    const book = await getRandomNewSuggestion(category);
    if (!book) return NextResponse.json({ error: "No suggestions for this category" }, { status: 404 });
    return NextResponse.json(book);
  }

  if (mode === "reread") {
    const book = await getRandomReread(category);
    if (!book) return NextResponse.json({ error: "No books in this category" }, { status: 404 });
    return NextResponse.json(book);
  }

  return NextResponse.json({ error: "mode must be 'new' or 'reread'" }, { status: 400 });
}
