# Submission

## What is included

- The app: Next.js (App Router, TypeScript strict), Prisma 6 schema and seed, API routes, and the editor UI. Source is in `src/`, `prisma/`.
- `tests/`: 47 Vitest tests in 5 files.
- `samples/`: `sample.md`, `sample.txt`, `sample.docx` for trying the import.
- Docs: `README.md`, `ARCHITECTURE.md`, `AI_WORKFLOW.md`, `AI_LOG.md`, plus the specs I wrote first (`SPEC.md`, `DESIGN.md`).

## Links

- Live app: https://teamdocs-taupe.vercel.app
- Repository: public on GitHub. TODO: paste the URL.
- Drive folder: TODO
- Walkthrough video: TODO

## Test accounts

No passwords. Pick one on `/login`.

- ahmar@ajaia.local
- reviewer@ajaia.local
- teammate@ajaia.local

The README has a two-minute path through the sharing flow.

## What works

- Create, rename, edit, delete documents. Changes persist after refresh.
- Bold, italic, underline, H1/H2, bullet and numbered lists, undo and redo.
- Autosave, manual save, Ctrl/Cmd+S, save status, unsaved-changes warning.
- Export to Markdown (file download) and to PDF (print view, user picks "Save as PDF" in the browser print dialog; not a server-generated PDF). Both are access-checked on the server.
- Import of `.txt`, `.md`, `.docx` up to 2 MB. Unsupported, empty, oversize and corrupt files show a message.
- Sharing by email as Can edit or View only, with role change and removal. Reviewer sees shared documents under "Shared with me" with the right behavior.
- Server-side access checks: a user with no share gets 403 from the API and the no-access page.
- Sanitization on every save and import.

## What is partial

- Saves are last-write-wins. No merge, no real-time sync.
- Auth is mocked (cookie with a user id).
- Sharing only reaches the three seeded users.
- I have not clicked through the Share and Import modals in a browser, including drag-and-drop. API behavior was checked with curl against the real database.
- The final polish pass (bottom-center toast, 768px toolbar wrapping, focus rings) was checked in code and by build, not by eye.

## What is next

See the end of `ARCHITECTURE.md`: a version check on save to stop silent overwrites, real auth, UI and browser tests, export, and inviting an email with no account yet.
