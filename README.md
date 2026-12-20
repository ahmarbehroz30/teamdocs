# TeamDocs

A small collaborative document editor I built for the Ajaia take-home. You can create and edit rich-text documents, import files, and share a document with another user as "Can edit" or "View only".

**Live:** https://teamdocs-taupe.vercel.app

## Test accounts

Login is mocked on purpose (see ARCHITECTURE.md). There are no passwords. Open `/login` and pick one:

- ahmar@ajaia.local (Ahmar)
- reviewer@ajaia.local (Reviewer)
- teammate@ajaia.local (Teammate)

Ahmar owns two seeded sample documents. One of them is already shared with Reviewer as an editor.

## Two-minute path through sharing

1. Go to the live URL and pick **Ahmar** on `/login`.
2. Click **New document**, give it a title, type a few lines, and wait for the "Saved" chip.
3. Click **Share**. Enter `reviewer@ajaia.local`, choose "View only", and add them.
4. Switch account (top right) to **Reviewer**. The document is under "Shared with me" with a "View only" badge. Open it: the toolbar is hidden and the text can't be edited.
5. Switch back to Ahmar, open Share, and change Reviewer to "Can edit". Switch to Reviewer again and edit the text.
6. Switch to **Teammate**. Opening the document's URL shows the no-access message, and `GET /api/documents/<id>` returns 403.

## Features

- Create, rename (click the title), edit and delete documents. Only the owner can delete.
- Rich text with TipTap: bold, italic, underline, paragraph / H1 / H2, bullet and numbered lists, undo and redo.
- Autosave about one second after you stop typing, a Save button, and Ctrl/Cmd+S. The status chip shows "Saving…", "Saved" or "Save failed. Retry". The browser warns before you leave with unsaved changes.
- Sharing by email with two roles, Can edit and View only. The owner can change a role or remove access.
- Dashboard with "My documents" and "Shared with me", client-side title search, "Shared with N" on owned rows, and owner name plus role badge on shared rows.
- File import into a new document.
- Export from the editor header (anyone who can view): **Download as Markdown** gives a `.md` file named after the title (`GET /api/documents/[id]/export?format=md`, converted with turndown, access-checked server-side). **Download as PDF** opens a print view (`/docs/[id]/print`, no app chrome, serif styling, A4 margins) in a new tab and opens the browser print dialog; choose "Save as PDF" there. There is no server-side PDF rendering, by design, to avoid heavy dependencies.
- Editor extras: shortcut hints in toolbar tooltips, a selection bubble menu (bold, italic, underline), a live word count, an "Unsaved changes" chip, and a banner on view-only documents.

## Supported uploads

`.txt`, `.md` and `.docx`, up to 2 MB. The type is checked by file extension and the size by byte count. Other types, empty files and files over 2 MB are rejected with a message. A corrupt `.docx` returns 422. Images in a `.docx` are dropped. Sample files are in `samples/`.

## Run it locally

You need Node 20 or newer and a Postgres database (I use Supabase).

```bash
npm install
cp .env.example .env     # fill in DATABASE_URL and DIRECT_URL
npx prisma db push
npx prisma db seed
npm run dev              # http://localhost:3000
npm test
```

`DATABASE_URL` is the pooled connection (with `?pgbouncer=true`). `DIRECT_URL` is the direct or session connection that the Prisma CLI uses. `npm run lint`, `npm run typecheck` and `npm run build` also work.

## Known limitations

- Saves are last-write-wins. If two people edit the same document, the later save overwrites the earlier one. There is no merge.
- There is no real-time sync. Another person's edits show up only after a reload.
- Auth is mocked. Anyone can pick any account, and the session is just a `userId` cookie. Do not put real data in it.
- Sharing only works with the three seeded users, since there is no sign-up.
- Not tested in a real browser by me: drag-and-drop on the import dialog.
