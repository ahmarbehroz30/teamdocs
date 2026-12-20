# AI log (real events only)

Append an entry whenever AI output was wrong, changed, rejected, or verified in a notable way. This file feeds AI_WORKFLOW.md, so nothing here should be invented.

Format: `- [time] tool: what happened -> what I did`

## Planning
- [setup] Claude chat: helped turn the brief into a scoped plan (stack, phases), a design spec (DESIGN.md) and a functional spec (SPEC.md). I reviewed and adjusted the scope.

## Build
- [Stage A] Antigravity: extracted `teamdocs.zip` into `/home/antigravity/teamdocs` and scaffolded Next.js 16 (App Router, strict TypeScript, Tailwind v4) without using `create-next-app` so existing starter files stayed untouched.
- [Stage A] Antigravity (caught before build): initially imported pure permission helpers inside `DocEditorClient.tsx` from `src/lib/permissions.ts`, which also imports `prisma`. That would have pulled `@prisma/client` into the client bundle. Extracted pure helpers (`canView`, `canEdit`, `canShare`, `canDelete`, `Access`) into `src/lib/permission-rules.ts` with zero Prisma imports and re-exported them from `src/lib/permissions.ts`.
- [Stage A] Antigravity (caught by ESLint): `react-hooks/preserve-manual-memoization` flagged recursive `performSave()` inside `useCallback` in `DocEditorClient.tsx`, and `react-hooks/set-state-in-effect` flagged resetting form state inside `useEffect` in `ImportModal.tsx` and `ShareModal.tsx`. Refactored `performSave` to drain `queuedSaveRef` in a `do ... while` loop, removed unused stub parameters, and split `ImportModal`/`ShareModal` into conditional mount wrappers (`if (!open) return null;`) so state resets on reopen without `useEffect`.
- [Stage A] Antigravity (caught during edit): a partial replacement in `ImportModal.tsx` briefly dropped its top-level imports and `ImportModalProps` interface; restored immediately and kept `open={true}` inside the mounted bodies.
- [Stage A] Antigravity (design choice): kept `Toast` positioned bottom-right to preserve the prototype's visual layout verbatim (noting DESIGN.md specifies bottom-center), switched `DocRow` and `TopBar` logo to `next/link`, added `suppressHydrationWarning` on relative timestamps, added `key` props by user/doc ID on client views so switching accounts via `router.refresh()` resets state, and kept `ShareModal`/`ImportModal` throwing honest placeholder errors until Stage B wires their API routes.
- [Stage A] Antigravity (verification): ran `node` check confirming `@tiptap/starter-kit@3.35.3` already bundles `@tiptap/extension-underline` (not registered twice); ran `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm run build` (Next.js 16.5.3 Turbopack), `npx prisma validate` with temporary placeholder env URLs, `npx tsx` assertions on `sanitizeDocumentHtml`/`permission-rules`/`schemas`, and `curl` checks against `next start` (`GET /api/health` -> 200, unauthenticated `GET /api/documents`, `PATCH`/`DELETE /api/documents/abc` -> 401). Could not run `prisma db push`, `prisma db seed`, or authenticated DB flows because `.env` was not present in the VM. Removed `/prototype` and cleaned stale `prototype` ignores from `tsconfig.json` and `eslint.config.mjs`.
