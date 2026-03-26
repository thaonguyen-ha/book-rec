import { sql } from "@vercel/postgres";

export type BookCategory = "fucked-up" | "easy";
export type BookStatus = "suggestion" | "read";

export interface Book {
  id: number;
  title: string;
  author: string | null;
  category: BookCategory;
  status: BookStatus;
  suggested_by: string | null;
  notes: string | null;
  read_date: string | null;
  semester: string | null;
  cover_url: string | null;
  created_at: string;
}

export async function getAllBooks(): Promise<Book[]> {
  const { rows } = await sql<Book>`SELECT * FROM books ORDER BY created_at DESC`;
  return rows;
}

export async function addBook(book: Omit<Book, "id" | "created_at">): Promise<Book> {
  const { rows } = await sql<Book>`
    INSERT INTO books (title, author, category, status, suggested_by, notes, read_date, semester, cover_url)
    VALUES (
      ${book.title}, ${book.author}, ${book.category}, ${book.status},
      ${book.suggested_by}, ${book.notes}, ${book.read_date}, ${book.semester}, ${book.cover_url}
    )
    RETURNING *
  `;
  return rows[0];
}

export async function updateCover(id: number, cover_url: string): Promise<void> {
  await sql`UPDATE books SET cover_url = ${cover_url} WHERE id = ${id}`;
}

export async function deleteBook(id: number): Promise<void> {
  await sql`DELETE FROM books WHERE id = ${id}`;
}

export async function getRandomNewSuggestion(category: BookCategory): Promise<Book | null> {
  const { rows } = await sql<Book>`
    SELECT * FROM books
    WHERE status = 'suggestion' AND category = ${category}
    ORDER BY RANDOM() LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function getRandomReread(category: BookCategory): Promise<Book | null> {
  const { rows } = await sql<Book>`
    SELECT * FROM books
    WHERE status = 'read' AND category = ${category}
    ORDER BY RANDOM() LIMIT 1
  `;
  return rows[0] ?? null;
}
