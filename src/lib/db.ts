import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "books.json");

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

interface Store {
  nextId: number;
  books: Book[];
}

function readStore(): Store {
  if (!fs.existsSync(DB_PATH)) {
    return { nextId: 1, books: [] };
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as Store;
}

function writeStore(store: Store): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(store, null, 2), "utf-8");
}

export function getAllBooks(): Book[] {
  return readStore().books.slice().reverse();
}

export function addBook(book: Omit<Book, "id" | "created_at">): Book {
  const store = readStore();
  const newBook: Book = {
    ...book,
    id: store.nextId,
    created_at: new Date().toISOString(),
  };
  store.books.push(newBook);
  store.nextId += 1;
  writeStore(store);
  return newBook;
}

export function updateBook(id: number, patch: Partial<Omit<Book, "id" | "created_at">>): void {
  const store = readStore();
  store.books = store.books.map((b) => (b.id === id ? { ...b, ...patch } : b));
  writeStore(store);
}

export function deleteBook(id: number): void {
  const store = readStore();
  store.books = store.books.filter((b) => b.id !== id);
  writeStore(store);
}

function pickRandom(pool: Book[]): Book | null {
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

// "I want to read something new" — any unread suggestion
export function getRandomNewSuggestion(): Book | null {
  return pickRandom(readStore().books.filter((b) => b.status === "suggestion"));
}

// "I want to get f*cked again" / "I want an easy re-read" — from already-read
export function getRandomReread(category: BookCategory): Book | null {
  return pickRandom(
    readStore().books.filter((b) => b.status === "read" && b.category === category)
  );
}
