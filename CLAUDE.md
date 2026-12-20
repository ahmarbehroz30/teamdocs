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
