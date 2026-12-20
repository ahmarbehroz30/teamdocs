# SPEC.md: TeamDocs functional spec

Assignment: lightweight collaborative document editor (Ajaia take-home). Timeboxed. Depth over breadth.

## Stack
Next.js (latest stable, App Router) + TypeScript strict + Tailwind. TipTap editor. Prisma pinned to v6 + Supabase Postgres. Vitest. Deploy on Vercel. No paid services, no external API keys for reviewers.

## Data model (prisma/schema.prisma)
- User: id (cuid), email (unique), name, createdAt
- Document: id (cuid), title (default "Untitled document"), content (String, sanitized HTML, default ""), ownerId -> User, createdAt, updatedAt
- DocumentShare: id, documentId -> Document (onDelete Cascade), userId -> User, role enum (VIEWER, EDITOR), createdAt, @@unique([documentId, userId])
Datasource: url = env("DATABASE_URL") (pooled, ?pgbouncer=true), directUrl = env("DIRECT_URL").

## Auth (mocked, on purpose)
Seed 3 users: ahmar@ajaia.local (Ahmar), reviewer@ajaia.local (Reviewer), teammate@ajaia.local (Teammate). /login lists them as clickable choices. Click sets an httpOnly cookie "userId" and redirects to /. lib/auth.ts getCurrentUser(). All pages except /login redirect to /login. Header shows the current user with a switch-account control and logout.

## Seed
The 3 users, plus 2 sample documents owned by Ahmar (heading, paragraph, bullet list), one shared with Reviewer as EDITOR.

## Permissions (lib/permissions.ts, the single source of truth)
Access = OWNER | EDITOR | VIEWER | null. getAccess(userId, documentId). Pure rule helpers: canView, canEdit, canShare (owner only), canDelete (owner only). Pure helpers have no Prisma calls. Never trust the client: every route and server page checks access server-side.

## API (route handlers, consistent JSON errors { error: string }, zod validation)
- GET /api/documents/[id]: 401 not logged in, 404 missing, 403 no access, else doc + access.
- PATCH /api/documents/[id] { title?, content? }: canEdit else 403. title 1..120 chars, content max 1,000,000 chars, content sanitized.
- DELETE /api/documents/[id]: owner only.
- POST /api/documents/[id]/shares { email, role }: owner only. Email trimmed and case-insensitive. 404 unknown email, 400 self-share, existing share => update role.
- GET /api/documents/[id]/shares: owner only.
- PATCH and DELETE /api/documents/[id]/shares/[userId]: owner only.
- POST /api/documents/import (multipart, field "file"): see Import.
- GET /api/health: { ok: true }.

## Sanitization
sanitize-html allowlist: p, br, strong, em, u, h1, h2, h3, ul, ol, li, blockquote. Applied on every save and import. Export schemas and sanitizer from lib files so tests import them without the Next runtime.

## Editor
TipTap with StarterKit (if the installed StarterKit already includes Underline do not register it twice). immediatelyRender: false. Toolbar: Bold, Italic, Underline, Paragraph/H1/H2, Bullet list, Numbered list, Undo, Redo. VIEWER role = read-only, toolbar hidden, "View only" badge.
Saving: debounced autosave (~1s), manual Save button, Ctrl/Cmd+S, status "Saving…/Saved/Save failed. Retry", beforeunload warning with unsaved changes, no save on initial load. Saves are last-write-wins (state this in README).
Title: inline editable, save on blur/Enter, empty => "Untitled document", max 120.

## Import
Accept .txt, .md, .docx up to 2 MB, validated by extension and size. Reject others with 400 "Unsupported file type. Please upload .txt, .md or .docx." Empty file and oversize file get clear messages. Corrupt file => 422 friendly message.
- .txt: escape HTML, blank-line paragraphs => <p>, single newlines => <br>
- .md: "marked" => HTML
- .docx: "mammoth" convertToHtml from Buffer, drop images
All output passes through the sanitizer. Title = filename without extension (max 120, fallback "Imported document"). Creates a new Document owned by the current user and returns { id }. Parsing logic lives in lib/import.ts as pure functions.

## Dashboard
"My documents" and "Shared with me" sections (see DESIGN.md). Owned rows show "Shared with N". Shared rows show owner name and role badge.

## Tests (Vitest, with @ path alias)
1. permissions rules: OWNER all; EDITOR view+edit only; VIEWER view only; null nothing.
2. getAccess with mocked Prisma (owner, EDITOR share, VIEWER share, unrelated => null).
3. zod schemas: valid passes; bad email, bad role, empty title, oversize content fail.
4. sanitizer: <script> and onerror stripped; allowed tags survive.
5. import: txt escaping/paragraphs, md headings/lists, md with raw HTML sanitized, extension validation, title fallback.
Tests must assert specific outcomes. No snapshot filler.

## Required docs (natural first-person voice from Ahmar, plain and specific, no marketing language, never claim things not in the code)
- README.md: what it is, live URL placeholder, seeded accounts, 2-minute reviewer path for the sharing flow, features, supported upload types and limit, local setup (Node version, env, prisma db push, seed, dev, test), known limitations.
- ARCHITECTURE.md: priorities and why, data model, permission model, why TipTap, why hosted Postgres (not SQLite on Vercel), why mocked auth, sanitization, scope cuts, what to build next with 2-4 hours.
- AI_WORKFLOW.md: built from AI_LOG.md, only real events.
- SUBMISSION.md: what's included, links, test accounts, what works / partial / next.

## Reviewer-facing acceptance checklist
1. Create, rename, edit, refresh: everything persists.
2. Bold, italic, underline, H1/H2, bullet and numbered lists work and persist.
3. Import sample.md, sample.txt, sample.docx: new editable docs. A .png is rejected with a clear message.
4. Share with reviewer@ajaia.local as View only, then Can edit. Reviewer sees it under "Shared with me" with the right behavior.
5. Teammate (not shared) gets no access, API returns 403.
6. npm test, npm run build pass.
