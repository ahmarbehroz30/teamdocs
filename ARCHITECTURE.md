# Architecture

## Priorities and why

The brief was timeboxed, so I chose depth over a long feature list. In order:

1. **Correct permissions.** Sharing is the part where a bug does real damage, so access rules are written once and tested.
2. **Documents that save reliably.** Autosave, a visible status, and a warning before losing changes.
3. **Safe content.** Everything stored as HTML goes through a sanitizer.
4. **A reviewer can run it in two minutes.** Hosted database, seeded users, no keys to set up.
5. **Polish** after the above.

## Stack

Next.js (App Router) with TypeScript strict, Tailwind v4, Prisma 6 on Supabase Postgres, TipTap, zod, Vitest. Deployed on Vercel, with functions pinned to `hnd1` in `vercel.json` because the database is in Tokyo.

## Data model (`prisma/schema.prisma`)

- **User**: id, email (unique), name, createdAt.
- **Document**: id, title (default "Untitled document"), content (sanitized HTML string), ownerId, createdAt, updatedAt.
- **DocumentShare**: id, documentId, userId, role (`VIEWER` or `EDITOR`), createdAt. Unique on (documentId, userId), and it is deleted with its document (cascade).

The owner is a column on Document, not a share row, so there is exactly one owner.

## Permission model

All rules live in `src/lib/permission-rules.ts` (pure functions: `canView`, `canEdit`, `canShare`, `canDelete`) and `src/lib/permissions.ts` (`getAccess(userId, documentId)`, which returns OWNER, EDITOR, VIEWER or null from the database). `permissions.ts` re-exports the pure helpers. They are split because `permissions.ts` imports Prisma, and the client components need the rules without pulling Prisma into the browser bundle.

- OWNER: view, edit, share, delete.
- EDITOR: view and edit.
- VIEWER: view.
- null: nothing.

Every API route and server page calls `getAccess` on the server. The UI hides buttons for roles that can't use them, but that is only convenience. A non-owner calling a share route gets 403, a viewer calling PATCH gets 403, and so on. Routes return `{ error }` with a status code: 401 not signed in, 403 no access, 404 missing, 400 bad input, 422 unreadable file.

## Why TipTap

I needed a real rich-text editor that stores clean HTML and has a small API for a custom toolbar. TipTap sits on ProseMirror, so undo/redo, lists and keyboard shortcuts are already handled. Writing my own `contenteditable` handling would have used the whole timebox for worse results. StarterKit already includes Underline, so I don't register it again.

## Why hosted Postgres instead of SQLite on Vercel

Vercel functions have no persistent disk. A SQLite file would reset or differ between function instances, so documents would disappear. Supabase Postgres gives persistent data on the free tier and the same database works locally and on Vercel. The cost is that a reviewer running locally needs a connection string.

## Why mocked auth

The assignment is about documents and sharing, not identity. Real auth (OAuth or email links) needs outside services and accounts, which a reviewer would have to set up. Instead, `/login` lists three seeded users and sets an httpOnly `userId` cookie. This is weak on purpose: it lets a reviewer switch between owner, editor, viewer and a stranger in seconds. It is not safe for real data. The permission code only needs "who is the current user", so swapping in real auth would change `src/lib/auth.ts` and the login page, not the rules.

## Sanitization

`src/lib/sanitize.ts` uses `sanitize-html` with an allowlist: `p, br, strong, em, u, h1, h2, h3, ul, ol, li, blockquote`, and no attributes. It runs on every save (create and PATCH) and on every import. Scripts, event handlers, links, images and styles are removed. Importing markdown containing `<script>` and `onerror` was checked against the real database and came back clean.

`sanitize-html` must be bundled by Next. Listing it in `serverExternalPackages` crashed every route that used it on Vercel (`ERR_REQUIRE_ESM`), so `next.config.ts` leaves it out and says why.

## Scope cuts

- No real-time collaboration or conflict handling. Saves are last-write-wins.
- No real auth, sign-up or invitations. You can share only with existing users.
- No version history, comments, export, or folders.
- No images in documents (docx images are dropped on import; the sanitizer would strip them anyway).
- Documents are one HTML string, so there is no partial update of a large document.
- No rate limiting.

## What I would build next with 2 to 4 more hours

1. A version check on save (send `updatedAt`, return 409 on mismatch) so a stale tab can't silently overwrite someone else's work. This is the cheapest fix for last-write-wins.
2. Real auth, probably Supabase Auth, replacing the cookie.
3. Component tests and one browser test for the share flow. Today the 55 Vitest tests cover rules, schemas, sanitizer, import and `getAccess`, but not the UI.
4. Export to `.md` or `.docx`.
5. A share dialog that can invite an email that has no account yet.
