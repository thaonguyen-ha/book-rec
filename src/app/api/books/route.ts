import { NextRequest, NextResponse } from "next/server";
import { getAllBooks, addBook, BookCategory } from "@/lib/db";
import { fetchCoverUrl } from "@/lib/covers";

export async function GET() {
  return NextResponse.json(await getAllBooks());
}

export async function POST(req: NextRequest) {
  const pw = req.headers.get("x-add-password");
  if (!pw || pw !== process.env.ADD_PASSWORD) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { title, author, category, status, suggested_by, notes, read_date, semester } = body;

  if (!title || !category) {
    return NextResponse.json({ error: "title and category are required" }, { status: 400 });
  }

  const validCategories: BookCategory[] = ["fucked-up", "easy"];
  if (!validCategories.includes(category)) {
    return NextResponse.json({ error: "invalid category" }, { status: 400 });
  }

  const cover_url = await fetchCoverUrl(title, author || null);
  const book = await addBook({
    title,
    author: author || null,
    category,
    status: status || "suggestion",
    suggested_by: suggested_by || null,
    notes: notes || null,
    read_date: read_date || null,
    semester: semester || null,
    cover_url,
  });
  return NextResponse.json(book, { status: 201 });
}
