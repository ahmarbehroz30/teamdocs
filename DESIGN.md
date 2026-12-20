# DESIGN.md: TeamDocs visual system

## Concept
A calm workspace for writing. The app chrome is cool and restrained. The document is the hero: a white sheet with a serif body on a soft grey-blue canvas. Spend boldness on the page and the editor, keep everything else quiet.

## Color tokens (CSS variables in globals.css, mapped in Tailwind)
- --canvas: #F3F5F8 (app background, cool light grey-blue)
- --surface: #FFFFFF (sheets, modals, menus)
- --ink: #1B2433 (primary text, deep blue-slate, not pure black)
- --ink-muted: #5B6678 (secondary text)
- --line: #E2E6EC (hairline borders)
- --accent: #0E6B73 (deep teal: primary buttons, focus, links)
- --accent-hover: #0A565D
- --accent-soft: #E1F0F1 (tint for selected states and shared items)
- --warn: #A8641A, --warn-soft: #FBF0E0 (view-only badge)
- --danger: #B4332E, --danger-soft: #FBE9E8
- --success: #2F7D5B

## Type
- UI: "Instrument Sans" (400, 500, 600). Next.js: next/font/google. Prototype: Google Fonts link.
- Document content and document title: "Source Serif 4" (400, 600, italic), 17px/1.7, max width 68ch.
- Scale: 12 / 13 / 14 (UI base) / 16 / 20 / 28 / 36. Sentence case everywhere, no ALL CAPS labels.
- Doc headings: H1 32px/1.2 semibold, H2 24px/1.3 semibold, serif, generous space above (1.6em). Lists must show visible bullets and numbers.

## Shape and depth (hierarchy, not one radius for everything)
- Radius: controls 6px, menus/modals 12px, the document sheet 3px (it should feel like paper).
- Shadows tinted with ink, layered and subtle. Sheet: 0 1px 2px rgba(27,36,51,.06), 0 12px 32px -12px rgba(27,36,51,.14). Modals slightly stronger. No shadow on list rows.
- Borders: 1px var(--line). Prefer hairlines over boxes.

## Layout
- Top bar (56px, white, bottom hairline): left logo mark + "TeamDocs", right account switcher (avatar + name).
- Dashboard: max-width 960px, centered. Header row: page title "Documents", a search field (filters titles client-side), then "Import file" (secondary) and "New document" (primary).
- Two sections, "My documents" and "Shared with me", each a LIST of rows (not cards): small page icon, title (500 weight), one-line plain-text preview in muted text, right-aligned metadata: owner avatar + name (shared section), role badge, "Shared with 2" (owned section), updated time. Rows separated by hairlines, whole row clickable, subtle background tint on hover.
- Editor page: sticky toolbar under the top bar (white, hairline). Icon buttons grouped with thin dividers (text style | marks | lists | undo/redo). Sheet centered (max-width 816px, 72px padding) on the canvas. Title is a large serif input at the top of the sheet, borderless until hover/focus.
- Editor header: back arrow, save status chip ("Saving…", "Saved", "Save failed. Retry"), ownership text ("Owned by you" / "Shared by Ahmar, can edit"), Share button (owner only).

## Components
- Avatar: initials on a deterministic muted color from the user id (6 desaturated hues). 28px in rows, 32px in top bar.
- Badges: pill, 12px/500, soft background + matching text. Owner = neutral grey, Can edit = accent-soft/accent, View only = warn-soft/warn.
- Buttons: primary (accent fill, white text), secondary (white, hairline border), ghost (toolbar). 36px height, 14px/500. Disabled at 50% opacity.
- Toolbar buttons 32px square. Active state = accent-soft background + accent icon. Icons from lucide-react.
- Modal: centered, 480px, backdrop rgba(27,36,51,.4), traps focus, closes on Esc and backdrop click.
- Toasts: bottom center, small, auto-dismiss in 3s, role="status".
- Skeleton loaders for lists (no shimmer under prefers-reduced-motion).

## Motion
Only motion that answers an action: modal fade/scale in 140ms, toast slide-in, button press. No entrance animations on page load, no hover lift on rows. Respect prefers-reduced-motion.

## Copy rules
Plain, specific, active voice, sentence case. Buttons name the action: "New document", "Import file", "Share", "Save changes".
- Empty "My documents": "No documents yet. Create one or import a .txt, .md or .docx file."
- Empty "Shared with me": "Nothing shared with you yet. Documents others share will show up here."
- Errors say what happened and what to do: "That file type isn't supported. Upload a .txt, .md or .docx file under 2 MB." Never apologize, never be vague.
- No access: "You don't have access to this document. Ask the owner to share it with you."

## Quality floor
Visible 2px focus ring (accent, 2px offset) on every interactive element. AA contrast. Keyboard-reachable toolbar, modal and menus with aria-labels. Works down to 768px wide (toolbar wraps). Tabular numbers for dates.
