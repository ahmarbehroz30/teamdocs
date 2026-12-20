# PROMPTS

Order: (1) Google AI Studio prototype -> (2) Claude Code stages A, B, C.
Before Claude Code: put these starter files in the repo root, and the exported AI Studio project in /prototype.

---

## 1. Google AI Studio (UI prototype with mocked data)

Paste everything between the lines. Paste the full text of DESIGN.md where it says [PASTE DESIGN.md HERE].

-----
Build a polished front-end prototype of "TeamDocs", a lightweight collaborative document editor (Google Docs-inspired). This is a UI prototype with a mocked data layer. A developer will later port the components into a Next.js app and replace the mock layer with a real backend, so structure the code for easy porting.

STACK: React + TypeScript + Tailwind. TipTap for the editor (@tiptap/react, @tiptap/starter-kit; do not register Underline twice if StarterKit already includes it). lucide-react for icons. marked and mammoth for file import in the mock layer.

CODE STRUCTURE (important):
- src/lib/types.ts: User, Doc, Share, Role types.
- src/lib/api.ts: the ONLY data layer. Async functions with realistic latency (150-300ms) and realistic errors, backed by an in-memory store seeded with data: listDocuments(userId), getDocument(userId, id), createDocument(userId), updateDocument(userId, id, patch), deleteDocument(userId, id), listShares(id), addShare(userId, id, email, role), updateShare(...), removeShare(...), importFile(userId, file). Enforce permissions inside these functions (owner / editor / viewer / none) and throw errors with messages and an HTTP-like status (401, 403, 404, 400, 422).
- src/components/: pure presentational components with props only (Button, Badge, Avatar, Modal, Toast, TopBar, DocRow, Toolbar, Editor, ShareModal, ImportModal, EmptyState, Skeleton).
- src/screens/: Login, Dashboard, DocPage, NoAccess, NotFound. Use a minimal hash router (no router library) so porting is simple.

SEED: users Ahmar (ahmar@ajaia.local), Reviewer (reviewer@ajaia.local), Teammate (teammate@ajaia.local). Two sample documents owned by Ahmar (heading, paragraph, bullet list), one shared with Reviewer as "can edit". Mock login: /login shows the three users as choices.

FEATURES:
- Dashboard with "My documents" and "Shared with me" lists, search, "New document", "Import file" (modal with drag-and-drop, note "Supported: .txt, .md, .docx, up to 2 MB", inline errors, rejects other types).
- Editor page: inline editable title, toolbar (Bold, Italic, Underline, Paragraph/H1/H2, Bullet list, Numbered list, Undo, Redo), debounced autosave (~1s) plus Save button and Ctrl/Cmd+S, status chip (Saving…, Saved, Save failed. Retry). VIEWER = read-only with toolbar hidden and a "View only" badge.
- Share modal (owner only): email input with suggestions, role select (Can edit / View only), collaborator list with role dropdown and Remove, inline errors (unknown email, sharing with yourself).
- States: loading skeletons, empty states, error states, no-access page, not-found page, toasts.

DESIGN: follow the design spec below exactly: tokens as CSS variables, Instrument Sans for UI and Source Serif 4 for document content (load from Google Fonts), lists of rows (not cards) on the dashboard, a paper-like document sheet on a grey-blue canvas, restrained motion, visible focus rings, sentence-case copy. Avoid generic template looks: no cream backgrounds, no terracotta accent, no all-caps eyebrow labels, no identical rounded card grids.

DONE WHEN: I can log in as each user, create/rename/format/save a doc, share it between users with both roles and see the correct owned/shared distinction and permissions, import a .md/.txt/.docx file into a new doc, and see sensible loading, empty and error states.

[PASTE DESIGN.md HERE]
-----

After it works: export or download the project, and place it in /prototype in the repo.

---

## 2. Claude Code, Stage A: Next.js app, real backend, UI ported

-----
Read CLAUDE.md, SPEC.md and DESIGN.md first. Starter files are in the repo root. An exported UI prototype built in Google AI Studio is in /prototype (React + Tailwind + TipTap with a mocked data layer in prototype/src/lib/api.ts).

CONTEXT: Nothing is built yet apart from the specs and the prototype.

THIS STAGE BUILDS: the real Next.js app with the database, mocked cookie auth, permissions, document API, and the prototype's UI ported over.

STEPS:
1. Scaffold Next.js (App Router, TypeScript strict, Tailwind) in the repo root without overwriting the starter files. Install prisma@6 and @prisma/client@6, zod, sanitize-html, TipTap, lucide-react, vitest.
2. Implement the Prisma schema, seed and .env usage exactly as in SPEC.md. I will fill in .env from .env.example.
3. Implement lib/auth.ts, lib/permissions.ts, the sanitizer, zod schemas and the document API routes from SPEC.md.
4. Port the prototype's components and screens into the Next.js app, preserving the look exactly. Fonts via next/font. Replace the mock api.ts calls with server components and server actions or fetch calls to the real API. Keep components presentational. Delete /prototype once the port is complete.
5. Implement autosave, title rename, delete with an in-page confirmation, no-access and not-found pages, loading and error boundaries.
6. Append to CLAUDE.md Progress log and AI_LOG.md.

TESTS I WILL RUN:
a) npx prisma db push && npx prisma db seed succeeds. npm run dev, / redirects to /login.
b) As Ahmar: 2 docs under My documents. As Reviewer: the shared doc under Shared with me with a "Can edit" badge and Ahmar's name.
c) Create a doc, rename it, apply bold, italic, underline, H1, H2, bullet and numbered list, wait for "Saved", hard refresh: everything persists.
d) As Reviewer, edit the shared doc and save. Open a doc Reviewer has no access to: no-access page, and the API returns 403.
e) Network off: "Save failed. Retry" appears and retry works.
f) Owner can delete a doc, others cannot.
g) npm run build passes.
-----

---

## 3. Claude Code, Stage B: sharing, import, tests

-----
Read CLAUDE.md, SPEC.md and DESIGN.md. Stage A is 100% done and verified (app, auth, editor, autosave, permissions, document API, UI ported).

THIS STAGE BUILDS: sharing with roles, file import, and the automated tests.

STEPS:
1. Share API routes and the Share modal exactly as in SPEC.md (owner only, upsert role, unknown email 404, self-share 400, role change, remove). Header shows ownership and role. Dashboard shows "Shared with N" on owned rows.
2. lib/import.ts and POST /api/documents/import for .txt, .md, .docx per SPEC.md (2 MB limit, sanitization, title from filename, clear errors). Import modal wired to it.
3. Vitest tests 1 to 5 from SPEC.md. Run them and fix failures.
4. Append to CLAUDE.md Progress log and AI_LOG.md.

TESTS I WILL RUN:
a) Share with reviewer@ajaia.local as View only: Reviewer sees it read-only, curl PATCH returns 403. Switch to Can edit: Reviewer can save. Remove: access disappears.
b) Unknown email and self-share give clear errors. Teammate cannot open the doc.
c) Import samples/sample.md, sample.txt, sample.docx: new editable docs with formatting intact. A .png or .pdf shows the unsupported-type message. A >2 MB file shows the size error. A .md containing <script> saves without the script.
d) npm test is green. Break a rule in permissions.ts on purpose, confirm a test fails, revert.
e) npm run build passes.
-----

---

## 4. Claude Code, Stage C: harden, deploy, docs

-----
Read CLAUDE.md, SPEC.md and DESIGN.md. Stages A and B are 100% done and verified.

THIS STAGE: polish, deploy readiness and documentation. No new features.

STEPS:
1. Consistent JSON errors everywhere, no stack traces leaked, app/not-found.tsx and app/error.tsx, /api/health, responsive down to 768px, a full UI quality pass against DESIGN.md (focus rings, contrast, empty states, copy, reduced motion). Take screenshots if you can and fix anything that looks off.
2. Vercel readiness: "postinstall": "prisma generate", build works on Vercel, env var list (DATABASE_URL pooled with ?pgbouncer=true, DIRECT_URL session pooler). Give me exact deploy steps and the command to seed the production database.
3. Write README.md, ARCHITECTURE.md, SUBMISSION.md per SPEC.md in my voice. Write AI_WORKFLOW.md strictly from AI_LOG.md. Do not invent anything. Mark any gap with TODO for me to fill in.
4. Run npm test, npm run lint, npm run build. Report results and anything you could not verify. Update CLAUDE.md.
-----

---

## 5. Claude Code: critical review (run once the app works)

-----
Read CLAUDE.md. Review this repo critically as a hiring reviewer would. Focus on permission holes, XSS, error handling, edge cases, UX bugs, and README accuracy. List problems by severity, fix the high-severity ones, add tests for them, and log what you found in AI_LOG.md.
-----
