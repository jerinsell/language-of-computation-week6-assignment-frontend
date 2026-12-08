# Week 6 Assignment: Library Frontend

This is my Module 6 assignment for MSAI-5523: the React + Vite frontend for our team's library app. It talks to the
[books API backend](https://github.com/yuexinghu02/language-of-computation-week6-assignment-backend)
over HTTP.

**Team:** John Hu (backend), Harlin Hickerson (frontend) and Jeremy Insell (frontend).

**Who built what:**
- **Books, Members and Loans screens:** built by Harlin Hickerson. This repository starts from his
  [frontend repository](https://github.com/hhickerson-design/language-of-computation-week6-assignment-frontend)
  (commit `cbf9ed9`), copied unchanged as the first commit.
- **Genres and themes, Series, the star breakdown and Similar books:** built by me (with Claude), for the
  features John added to the backend in version 2.1.

## Running it

1. Start the backend first by following its README. It must answer at `http://localhost:8000/health`.
2. In this folder:

   ```
   npm install
   npm run dev
   ```

3. Open http://localhost:5173.

The frontend calls `http://localhost:8000` by default. To use another address, copy
`.env.example` to `.env`, change `VITE_API_URL`, and restart `npm run dev`.

## What's here

| Path | What it is |
| --- | --- |
| `src/api.js` | Every call to the backend, plus turning its error replies into readable messages |
| `src/App.jsx` | The page frame: header and the Books / Members / Loans tabs (`#books`, `#members`, `#loans`) |
| `src/books/` | Books: search and filters (including on the shelf / on loan), paged results, and a detail panel |
| `src/members/` | Members: search, add, edit, delete, and each member's loans |
| `src/loans/` | Loans: filter by status (out, overdue, returned), lend a book, renew, return, delete |
| `src/components/` | Pieces every screen shares: page buttons and the pop-up window |
| `src/usePaged.js`, `src/format.js` | Loading a page of results, and date/status formatting |

When the backend refuses something (for example deleting a member who still has books out),
the screen shows the backend's own message as-is.

## Working together

Each of us builds a different part of the UI on our own branch, then merges into `main`.
Build against what the backend actually offers: `http://localhost:8000/openapi.json`, or
the interactive version at `http://localhost:8000/docs`.

```
npm run lint    # check the code
npm run build   # make sure it compiles
```
