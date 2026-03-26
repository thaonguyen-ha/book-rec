import { NextRequest, NextResponse } from "next/server";
import { getRandomSuggestion, BookCategory } from "@/lib/db";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") as BookCategory | null;
  if (!category || !["fucked-up", "easy"].includes(category)) {
    return NextResponse.json(
      { error: "category must be 'fucked-up' or 'easy'" },
      { status: 400 }
    );
  }
  const book = getRandomSuggestion(category);
  if (!book) {
    return NextResponse.json({ error: "No suggestions for this category" }, { status: 404 });
  }
  return NextResponse.json(book);
}
