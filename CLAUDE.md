# CLAUDE.md: project context (read this first)

**Project:** TeamDocs, a lightweight collaborative document editor for the Ajaia "AI-Native Full Stack Developer" take-home. Timeboxed. Quality and judgment over feature count.

**Read before working:** DESIGN.md (all UI decisions) and SPEC.md (features, data model, API, tests, docs).

## Conventions
- TypeScript strict. Small, readable files. No dead code.
- Access control only through lib/permissions.ts, enforced server-side. Never trust the client.
- Never commit secrets. .env is gitignored; .env.example has placeholders only.
- Reuse shared UI components (Button, Badge, Avatar, Modal, Toast, TopBar). Follow DESIGN.md copy rules.
- Do not add features beyond SPEC.md without asking.

## Workflow rules
- After each stage, append an entry to "Progress log" below: what was done, what's next, known issues.
- After each stage, append honest entries to AI_LOG.md: what the AI generated, bugs it introduced, what was changed or rejected and why, how it was verified. Never invent events.
- If a tool or account runs out, the next agent resumes from this file.

## Tool flow
1. Google AI Studio: UI prototype with mocked data (exported into /prototype).
2. Claude Code: port UI into Next.js, add real backend, sharing, import, tests, deploy, docs.

## Progress log
- (empty) Starter files added. Supabase project, GitHub repo and Vercel project are created. No app code yet.
- [Stage A] Scaffolded Next.js 16 (App Router, TypeScript strict, Tailwind v4) in `/home/antigravity/teamdocs` (extracted from uploaded `teamdocs.zip`) without overwriting starter files. Installed `prisma@6`, `@prisma/client@6`, `zod`, `sanitize-html`, `@tiptap/react`/`@tiptap/starter-kit`/`@tiptap/pm` v3 (StarterKit already includes Underline; not registered twice), `lucide-react`, `vitest`, and `tsx`. Created `prisma/schema.prisma`, idempotent `prisma/seed.ts`, and `.env.example`. Implemented `src/lib/prisma.ts`, `src/lib/permission-rules.ts`, `src/lib/permissions.ts`, `src/lib/sanitize.ts`, `src/lib/schemas.ts`, `src/lib/auth.ts`, `src/lib/documents.ts`, `src/lib/http.ts`, `src/lib/types.ts`, `src/lib/utils.ts`, and API routes (`/api/health`, `/api/auth/login`, `/api/auth/logout`, `/api/documents`, `/api/documents/[id]`). Ported all prototype components and screens with `next/font/google` (`Instrument Sans`, `Source Serif 4`), autosave (~1s debounce, manual Save, Ctrl/Cmd+S, `beforeunload` warning), inline title rename, delete confirmation modal, loading/error/not-found boundaries, and no-access view. Removed `/prototype`.
  - **What's next (Stage B):** Sharing API routes (`GET/POST /api/documents/[id]/shares`, `PATCH/DELETE /api/documents/[id]/shares/[userId]`) wired to `ShareModal`, file import (`lib/import.ts`, `POST /api/documents/import`) wired to `ImportModal`, and Vitest test suite from SPEC.md.
  - **Known issues / unverified:** `.env` with Supabase `DATABASE_URL` and `DIRECT_URL` was not present in the remote VM workspace, so `prisma db push`, `prisma db seed`, and live end-to-end authenticated DB flows could not be executed here. `ShareModal` and `ImportModal` are ported as presentational UI and currently show honest "connected in the next stage" errors when submitted. Toast remains bottom-right to match the prototype exactly (DESIGN.md notes bottom-center). `npm run typecheck`, `npm run lint`, `npm run build`, `prisma validate` (with temporary placeholder URLs), helper assertions, and unauthenticated HTTP checks passed.
- [Stage B] Sharing, import and tests. Added `src/lib/shares.ts` (owner guard via `getAccess`/`canShare`, share DTO), routes `GET/POST /api/documents/[id]/shares` and `PATCH/DELETE /api/documents/[id]/shares/[userId]` (owner only, zod, case-insensitive trimmed email, 404 "No user with that email", 400 self-share, POST upserts the role). Wired `ShareModal` (add, role dropdown, remove, inline success/error, `<datalist>` of the other users) through `DocEditorClient`, which now takes a `users` prop from the doc page. Added `marked` + `mammoth`, pure `src/lib/import.ts` (`validateUpload`, `txtToHtml`, `mdToHtml`, `docxToHtml`, `titleFromFilename`, all output through the sanitizer), `POST /api/documents/import` (200 `{ id }`, 400/401/422 cases) and wired `ImportModal` through `DashboardClient`. Changed `UNSUPPORTED_FILE_MESSAGE` in `utils.ts` to the SPEC wording. Added 5 Vitest files in `tests/` (47 tests).
  - **Verified:** typecheck, lint, `npm test` (47 pass), `npm run build`; mutation check (VIEWER made editable in `permission-rules.ts` -> VIEWER test failed, reverted); live curl run against `next dev` with the real Supabase DB (share/role/remove/403/404/400 flows, import of sample.md/.txt/.docx, .png, 2.2 MB, empty, corrupt, XSS markdown). Test documents were deleted afterwards.
  - **Not verified:** the Share and Import modals in a real browser (no click-through, no drag-and-drop); the exact 2 MB boundary over HTTP (covered by a unit test only); behaviour on Vercel; Toast position still differs from DESIGN.md (carried over from Stage A).
  - **Calls I made:** import returns HTTP 200 (not 201) to match the request; the size/empty/extension rules reuse `validateImportFile` in `utils.ts` so the browser and server share one rule; imports over 1,000,000 chars of HTML are rejected with 400; a doc whose HTML is empty after conversion (e.g. images only) is still created; "Shared by <owner>, can edit/view only" header and dashboard "Shared with N" already existed from Stage A and were left as is.
  - **What's next:** README.md, ARCHITECTURE.md, AI_WORKFLOW.md, SUBMISSION.md; deploy check on Vercel.
- [Stage C] Polish and docs. Toast is now bottom-center (3s auto-dismiss, 4.5s for errors); title input focus ring matches DESIGN.md; toolbar wraps at 768px (no horizontal scroll); error page copy is specific. All API routes return `{ error }` and log details server-side only. Wrote README.md, ARCHITECTURE.md, AI_WORKFLOW.md, SUBMISSION.md in Ahmar's voice.
  - **Verified:** `npm test` (47 pass), `npm run lint`, `npm run typecheck`, `npm run build`.
  - **Not verified:** the polish changes in a browser (768px, toast, focus rings); modals and drag-and-drop in a browser; the redeploy of this commit (committed, not pushed).
  - **What's next:** push, confirm the Vercel deploy, fill the TODOs in SUBMISSION.md (repo URL, Drive folder, video URL) and AI_WORKFLOW.md.
- [Stage D] Export and polish. Export menu (Markdown via `/api/documents/[id]/export?format=md`, PDF via `/docs/[id]/print` + browser print dialog), TipTap bubble menu, word count, "Unsaved changes" chip, view-only banner, shortcut hints, dashboard row accent. README and SUBMISSION updated.
  - **Verified:** `npm test`, lint, typecheck, build; export route and print page checked in Chrome through in-page fetch; Export menu seen open.
  - **Not verified:** actual print/PDF output, bubble menu, view-only banner, 768/1280 layouts, share modal (unchanged), export as VIEWER or no-access user.
  - **What's next:** push, confirm the Vercel deploy, fill the SUBMISSION TODOs.
