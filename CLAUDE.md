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
