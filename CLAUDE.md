# Book Club App — CLAUDE.md

## Project Overview

A web app for a book club that reads "F*cked Up Books" alternating with "Easy Reads". The app lets club members:
1. Store book suggestions (for future reads)
2. Track books already read (categorized as "fucked-up" or "easy")
3. Randomly pick a book from the suggestion list

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4
- **Storage**: JSON file (`books.json` in project root, auto-created on first run)
- **Runtime**: Node.js

## Project Structure

```
src/
  app/
    api/
      books/
        route.ts          # GET all books, POST new book
        [id]/route.ts     # DELETE a book by id
      random/
        route.ts          # GET a random suggestion
    globals.css
    layout.tsx
    page.tsx              # Main UI (client component)
  lib/
    db.ts                 # SQLite database layer
books.json                # JSON data store (auto-created on first run, gitignored)
```

## Data Model

```typescript
interface Book {
  id: number;
  title: string;
  author: string | null;
  category: "fucked-up" | "easy" | "suggestion";
  suggested_by: string | null;
  notes: string | null;
  read_date: string | null;  // ISO date string, e.g. "2024-03-15"
  created_at: string;
}
```

**Categories:**
- `suggestion` — books someone recommended for future reading; shown in the random picker
- `fucked-up` — books already read in a "F*cked Up" slot
- `easy` — books already read in an "Easy Read" slot

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/books` | Return all books |
| POST | `/api/books` | Add a book (body: `{title, author?, category, suggested_by?, notes?, read_date?}`) |
| DELETE | `/api/books/:id` | Remove a book |
| GET | `/api/random` | Return a random suggestion |

## Development

```bash
npm install
npm run dev       # starts at http://localhost:3000
npm run build
npm run start
```

## Workflow

Every session starts with a to-do list that breaks the task into discrete steps. Mark each item complete as you go before moving to the next.

## Git Workflow

After every iteration or meaningful change, create a git commit with an informative message. Commit messages should:
- Use the imperative mood ("Add feature" not "Added feature")
- Briefly describe *what* changed and *why* if not obvious
- Examples: `Add book cover fetching via Open Library API`, `Redesign UI into three-page layout`, `Fix random picker to filter by category`

```bash
git add <specific files>
git commit -m "Short description of what changed"
```

Never commit `books.json`, `node_modules/`, or `.next/`.

## Notes

- `books.json` is auto-created on first server request; it's gitignored
- The data file lives at the project root (next to `package.json`)
- No native modules — pure Node.js `fs` for storage, zero build dependencies
- Three pages: `/` (random picker), `/add` (suggest a book), `/library` (full list)

## Future Ideas

- Edit/update a book entry
- Mark a suggestion as "read" (move it to fucked-up or easy)
- Rating or review per book
- Export list to CSV or markdown
- Authentication so only club members can modify the list
