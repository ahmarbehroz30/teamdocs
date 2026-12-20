# AI workflow

This is written from `AI_LOG.md`, which I kept as I went.

## Tools I used

- **Claude (chat):** turned the brief into a scoped plan, `DESIGN.md` and `SPEC.md`. I reviewed and adjusted the scope.
- **Google AI Studio:** the UI prototype with mocked data. I clicked through it in the browser (logging in as each seeded user, creating, sharing and importing) before porting it. I did not edit its code by hand.
- **Antigravity:** Stage A. It scaffolded the Next.js app, schema, auth, API routes and ported the prototype components. It also handled the first deploy fixes.
- **Claude Code:** Stage B (sharing routes, import, tests) and the final polish and docs pass.

## Where AI sped me up

- Stage A produced a working app skeleton (Next.js 16, Prisma schema, seed, auth, document API, all UI screens, autosave) in one pass.
- Stage B produced the share routes, `lib/shares.ts`, `lib/import.ts`, the import route, the modal wiring and 5 test files with 47 tests.
- Stage B also did the repetitive live checking against the real database with curl, which would have been tedious by hand.

## What I changed, rejected or caught

- **Prisma in the client bundle (Stage A).** The editor client imported the permission helpers from `permissions.ts`, which imports Prisma. Caught before build. I moved the pure helpers into `permission-rules.ts` with no Prisma import.
- **Lint failures (Stage A).** ESLint flagged a recursive `performSave()` inside `useCallback` and state resets inside `useEffect` in the two modals. I refactored the save into a loop that drains a queued-save ref, and made the modals mount only when open.
- **Dropped imports (Stage A).** A partial edit to `ImportModal.tsx` removed its imports and props interface for a moment. It was restored right away.
- **Toast position (Stage A).** The AI kept the prototype's bottom-right toast against `DESIGN.md`. I moved it to bottom-center in the polish pass.
- **My own tooling bug (Stage B).** A Python one-off that edited `ShareModal.tsx` crashed on a non-ASCII character after it had already edited two other files, so typecheck failed. I redid the edits with explicit UTF-8 and checked `git diff --stat` for stray changes.
- **Wrong model name (Stage B).** Claude Code typed `Share` where the Prisma model is `DocumentShare`. Caught before running anything.
- **Test bug (Stage B).** My first sanitizer test expected `<br>` but `sanitize-html` outputs `<br />`. It was the single failure in the first run. I fixed the test, not the sanitizer, and removed a pointless `.replace` left in the txt test.
- **Duplicate validation (Stage B).** `utils.ts` already had a client-side file validator with a different message than `SPEC.md`. I had `validateUpload` delegate to it and changed the message, so the browser and server share one rule.
- **The sanitize-html crash on Vercel (Deploy).** Stage A had generated `serverExternalPackages: ['sanitize-html']` in `next.config.ts`. It worked on my local Node 24. On Vercel every API route that imported the sanitizer returned an empty 500 (`ERR_REQUIRE_ESM`, because htmlparser2 is ESM-only), so pages loaded but saving showed "Save failed. Retry". I found it in the Vercel runtime logs, removed the setting so Next bundles the package, and redeployed. Saving then worked on the live site.
- **Latency (Deploy).** Functions ran in iad1 and the database is in Tokyo, so pages took over 10 seconds. I added `vercel.json` with `regions: ["hnd1"]`.
- **Environment problems (Deploy).** A Supabase password with `@ ! #` broke the connection string, so I reset it to letters and numbers. An interrupted `npm install` left `node_modules` half-installed, and a bare `npx prisma generate` pulled Prisma 8 instead of the pinned v6. A corrupt SWC binary from the same install broke `next dev`. I finished the install, used only the local Prisma 6, and reinstalled `@next/swc-win32-x64-msvc`.
- **Vercel deployment block (Deploy).** Vercel blocked a git-triggered deployment because the commit author was not a collaborator on a private repo (Hobby plan). I made the repo public.

## How I verified

- **Static checks:** typecheck, lint and `next build` after each stage.
- **55 Vitest tests** (6 files): permission rules, `getAccess` with mocked Prisma, zod schemas, sanitizer, import, Markdown export.
- **Mutation check:** I made `canEdit` return true for VIEWER in `permission-rules.ts`. The VIEWER test failed, then I reverted with `git checkout`.
- **curl against the real database (Stage B):** 401 without a cookie; teammate gets 403 on the shares routes and the document; a View-only share gets 403 on PATCH; re-sharing as Can edit upserts the role and PATCH returns 200 while DELETE stays 403; removing the share gives 403 again; unknown email 404, self-share 400, bad email or role 400. Import: sample `.md`, `.txt`, `.docx` return 200 with `{ id }`; `.png`, a 2.2 MB `.txt` and an empty file return 400; a corrupt `.docx` returns 422. Markdown containing `<script>` and `onerror` was saved as clean `<h1>` and `<p>`. I deleted the test documents afterwards.
- **Vercel runtime logs:** how I found the sanitize-html crash.
- **Stage A, no database:** a VM without `.env` could only run typecheck, lint, build, `prisma validate` and unauthenticated curl checks. The database flows were not run then.

## Not verified

- **Checked on the deployed site afterwards, with Claude driving a browser:** login, the dashboard, the editor and saving, the Share modal (email field, role picker, collaborator list), the Export menu, dropping a `.png` on the Import dialog (rejected with the unsupported-type message, nothing created) and dropping a `.md` (a new document with the heading, bold text, bullets and numbered list). I also ran the share, permission, export and import API checks against the live deployment as Ahmar, Reviewer and Teammate, and deleted the test documents.
- **Also checked in the browser:** the view-only banner and badge as the Reviewer, the editor at 768px width (no sideways scroll), and `.docx` import (`sample.docx` keeps its heading, bold text and list). On the final pass I ran a 22-step check against the live site (create, rename, format, save, reopen, script stripping, `.txt`/`.md`/`.docx` import, Markdown export, the full share and permission matrix) and all steps passed.
- **Checked by hand by me (Ahmar) at the end:** PDF export from the print view, the selection bubble menu, sharing and changing roles through the buttons, and switching accounts. Clicking through found two bugs that the API checks could not see, a flickering Share modal and account switching that did nothing on a document page. Both are fixed and are in `AI_LOG.md`.
- **Not covered:** there are no automated browser (end-to-end) tests, and the two fixes above have no automated test.
