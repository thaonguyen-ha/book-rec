import { sql } from "@vercel/postgres";
import { NextResponse } from "next/server";

const SEED = [
  { title: "Saturnalia", author: "Stephanie Feldman", category: "fucked-up", status: "read", semester: "Fall 2022", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2022-12-01T00:00:00.000Z" },
  { title: "We Are Each Other's Harvest", author: "Natalie Baszile", category: "easy", status: "read", semester: "Fall 2022", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2022-12-02T00:00:00.000Z" },
  { title: "The Mountain in the Sea", author: "Ray Nayler", category: "fucked-up", status: "read", semester: "Spring 2023", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2023-01-01T00:00:00.000Z" },
  { title: "Light from Uncommon Stars", author: "Ryka Aoki", category: "easy", status: "read", semester: "Spring 2023", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2023-01-02T00:00:00.000Z" },
  { title: "The Displacements", author: "Bruce Holsinger", category: "fucked-up", status: "read", semester: "Spring 2023", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2023-01-03T00:00:00.000Z" },
  { title: "Sign Here", author: "Claudia Lux", category: "easy", status: "read", semester: "Spring 2023", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2023-01-04T00:00:00.000Z" },
  { title: "How High We Go in the Dark", author: "Sequoia Nagamatsu", category: "fucked-up", status: "read", semester: "Fall 2023", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2023-09-01T00:00:00.000Z" },
  { title: "A Psalm for the Wild-Built & A Prayer for the Crown-Shy", author: "Becky Chambers", category: "easy", status: "read", semester: "Fall 2023", notes: "Monk & Robot Duology", suggested_by: null, read_date: null, cover_url: null, created_at: "2023-09-02T00:00:00.000Z" },
  { title: "The Memory Police", author: "Yoko Ogawa", category: "fucked-up", status: "read", semester: "Fall 2023", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2023-09-03T00:00:00.000Z" },
  { title: "Thornhedge", author: "T. Kingfisher", category: "easy", status: "read", semester: "Winter 2023", notes: "Winter break read", suggested_by: null, read_date: null, cover_url: null, created_at: "2023-12-20T00:00:00.000Z" },
  { title: "Land of Milk and Honey", author: "C. Pam Zhang", category: "fucked-up", status: "read", semester: "Spring 2024", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2024-01-01T00:00:00.000Z" },
  { title: "Erotic Stories for Punjabi Widows", author: "Balli Kaur Jaswal", category: "easy", status: "read", semester: "Spring 2024", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2024-01-02T00:00:00.000Z" },
  { title: "Freshwater", author: "Akwaeke Emezi", category: "fucked-up", status: "read", semester: "Spring 2024", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2024-01-03T00:00:00.000Z" },
  { title: "Killers of a Certain Age", author: "Deanna Raybourn", category: "easy", status: "read", semester: "Spring 2024", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2024-01-04T00:00:00.000Z" },
  { title: "The Three-Body Problem", author: "Cixin Liu", category: "fucked-up", status: "read", semester: "Summer 2024", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2024-06-01T00:00:00.000Z" },
  { title: "The Immortal King Rao", author: "Vauhini Vara", category: "fucked-up", status: "read", semester: "Fall 2024", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2024-09-01T00:00:00.000Z" },
  { title: "Remarkably Bright Creatures", author: "Shelby Van Pelt", category: "easy", status: "read", semester: "Fall 2024", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2024-09-02T00:00:00.000Z" },
  { title: "Galapagos", author: "Kurt Vonnegut", category: "fucked-up", status: "read", semester: "Fall 2024", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2024-09-03T00:00:00.000Z" },
  { title: "Paul Takes the Form of a Mortal Girl", author: "Andrea Lawlor", category: "easy", status: "read", semester: "Spring 2025", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2025-01-01T00:00:00.000Z" },
  { title: "Womb City", author: "Tlotlo Tsamaase", category: "fucked-up", status: "read", semester: "Spring 2025", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2025-01-02T00:00:00.000Z" },
  { title: "A Sorceress Comes to Call", author: "T. Kingfisher", category: "easy", status: "read", semester: "Spring 2025", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2025-01-03T00:00:00.000Z" },
  { title: "Playground", author: "Richard Powers", category: "fucked-up", status: "read", semester: "Spring 2025", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2025-01-04T00:00:00.000Z" },
  { title: "The Covenant of Water", author: "Abraham Verghese", category: "fucked-up", status: "read", semester: "Summer 2025", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2025-06-01T00:00:00.000Z" },
  { title: "All the Water in the World", author: "Eiren Caffall", category: "fucked-up", status: "read", semester: "Fall 2025", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2025-09-01T00:00:00.000Z" },
  { title: "Lessons in Magic and Disaster", author: "Charlie Jane Anders", category: "easy", status: "read", semester: "Fall 2025", notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2025-09-02T00:00:00.000Z" },
  { title: "Automatic Noodle", author: "Annalee Newitz", category: "easy", status: "read", semester: "Fall 2025", notes: null, suggested_by: null, read_date: null, cover_url: "https://covers.openlibrary.org/b/id/14855941-M.jpg", created_at: "2025-09-03T00:00:00.000Z" },
  { title: "Lessons in Chemistry", author: "Bonnie Garmus", category: "easy", status: "suggestion", semester: null, notes: null, suggested_by: null, read_date: null, cover_url: "https://covers.openlibrary.org/b/id/12725772-M.jpg", created_at: "2026-03-26T00:00:00.000Z" },
  { title: "The Frozen River", author: "Ariel Lawson", category: "easy", status: "suggestion", semester: null, notes: "Nashville author", suggested_by: null, read_date: null, cover_url: null, created_at: "2026-03-26T00:00:01.000Z" },
  { title: "Love, Theoretically", author: "Ali Hazelwood", category: "easy", status: "suggestion", semester: null, notes: null, suggested_by: null, read_date: null, cover_url: "https://covers.openlibrary.org/b/id/13264824-M.jpg", created_at: "2026-03-26T00:00:02.000Z" },
  { title: "Space Opera", author: "Catherynne M. Valente", category: "easy", status: "suggestion", semester: null, notes: null, suggested_by: null, read_date: null, cover_url: "https://covers.openlibrary.org/b/id/8579844-M.jpg", created_at: "2026-03-26T00:00:03.000Z" },
  { title: "The Bear and the Nightingale", author: "Katherine Arden", category: "easy", status: "suggestion", semester: null, notes: null, suggested_by: null, read_date: null, cover_url: "https://covers.openlibrary.org/b/id/11946359-M.jpg", created_at: "2026-03-26T00:00:04.000Z" },
  { title: "Black Flame", author: "Gretchen Felker-Martin", category: "fucked-up", status: "suggestion", semester: null, notes: null, suggested_by: null, read_date: null, cover_url: null, created_at: "2026-03-26T00:00:05.000Z" },
  { title: "Too Like the Lightning", author: "Ada Palmer", category: "fucked-up", status: "suggestion", semester: null, notes: null, suggested_by: null, read_date: null, cover_url: "https://covers.openlibrary.org/b/id/8600692-M.jpg", created_at: "2026-03-26T00:00:06.000Z" },
  { title: "The Buffalo Hunter Hunter", author: "Stephen Graham Jones", category: "fucked-up", status: "suggestion", semester: null, notes: null, suggested_by: null, read_date: null, cover_url: "https://covers.openlibrary.org/b/id/14853611-M.jpg", created_at: "2026-03-26T00:00:07.000Z" },
] as const;

export async function POST() {
  await sql`
    CREATE TABLE IF NOT EXISTS books (
      id          SERIAL PRIMARY KEY,
      title       TEXT NOT NULL,
      author      TEXT,
      category    TEXT NOT NULL,
      status      TEXT NOT NULL DEFAULT 'suggestion',
      suggested_by TEXT,
      notes       TEXT,
      read_date   TEXT,
      semester    TEXT,
      cover_url   TEXT,
      created_at  TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  const { rows } = await sql`SELECT COUNT(*) FROM books`;
  if (Number(rows[0].count) > 0) {
    return NextResponse.json({ message: "Already initialized", count: Number(rows[0].count) });
  }

  for (const b of SEED) {
    await sql`
      INSERT INTO books (title, author, category, status, suggested_by, notes, read_date, semester, cover_url, created_at)
      VALUES (${b.title}, ${b.author}, ${b.category}, ${b.status}, ${b.suggested_by}, ${b.notes}, ${b.read_date}, ${b.semester}, ${b.cover_url}, ${b.created_at})
    `;
  }

  return NextResponse.json({ seeded: SEED.length });
}
