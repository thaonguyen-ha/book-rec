import { NextResponse } from "next/server";
import { getAllBooks, updateBook } from "@/lib/db";
import { fetchCoverUrl } from "@/lib/covers";

export async function POST() {
  const books = getAllBooks().filter((b) => !b.cover_url);

  let updated = 0;
  for (const book of books) {
    const cover_url = await fetchCoverUrl(book.title, book.author);
    if (cover_url) {
      updateBook(book.id, { cover_url });
      updated++;
    }
  }

  return NextResponse.json({ updated, total: books.length });
}
