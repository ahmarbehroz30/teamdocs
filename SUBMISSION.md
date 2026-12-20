# Submission

## What is included

- The app: Next.js (App Router, TypeScript strict), Prisma 6 schema and seed, API routes, and the editor UI. Source is in `src/`, `prisma/`.
- `tests/`: 55 Vitest tests in 6 files.
- `samples/`: `sample.md`, `sample.txt`, `sample.docx` for trying the import.
- Docs: `README.md`, `ARCHITECTURE.md`, `AI_WORKFLOW.md`, `AI_LOG.md`, plus the specs I wrote first (`SPEC.md`, `DESIGN.md`).

## Links

- Live app: https://teamdocs-taupe.vercel.app
- Repository: https://github.com/ahmarbehroz30/teamdocs (public)
- Drive folder: https://drive.google.com/drive/folders/1pIXa8hxlKFuHLMVYzw75cHFvuetoL0Ej?usp=sharing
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
- Checked in a browser on the deployed site: the Share modal, the Export menu, and the Import dialog with a dropped `.png` (rejected) and `.md` (imported). Not checked by eye: Save as PDF output, the selection bubble menu, the view-only banner, and a `.docx` import through the dialog (tested over curl only).

## What is next

See the end of `ARCHITECTURE.md`: a version check on save to stop silent overwrites, real auth, UI and browser tests, export, and inviting an email with no account yet.
