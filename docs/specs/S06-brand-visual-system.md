# S06 — Brand and visual system

| Field | Value |
| --- | --- |
| Status | Done |
| Milestone | M1 — Look and shell ([roadmap](../context/project/roadmap.md)) |
| Areas | design · docs |
| Branch | `spec/s06-brand-visual-system` |
| Depends on | — |
| Product (KB) | KB 17 (all), KB 06 §3 (guides), KB 01 §6 and KB 16 §7 (tone), KB 09 §9 (celebrations) |
| Read first | [`../design/DESIGN.md`](../design/DESIGN.md), [`frontend/ui-and-accessibility.md`](../context/frontend/ui-and-accessibility.md) |

## Goal

The product has a visual system ready for code: brand personality, logo and icons, design tokens with checked contrast, illustration and motion direction, and the 10 world guides defined. Closes P-2. The name stays provisional (P-1, D-77).

## Scope

**In:**

- Brand personality (3 adjectives), voice examples ("así sí / así no") added to KB 17.
- Logo (mark + wordmark), favicon, PWA icons (192, 512, maskable) and an OG image template, in `docs/design/assets/`.
- Tokens in `DESIGN.md`: colours (brand, surfaces, text, success, warning, danger, skill colours L/S/R/W), typography (web fonts available through `next/font`), spacing, radii, shadows, motion durations; light theme (dark theme decision).
- Component direction: buttons, inputs, cards, chips, progress bars, timer, recorder, audio player, feedback panel, stars, streak/gems badges, toasts, dialogs, empty states.
- Illustration style for map, worlds, avatar parts and guides; the 10 guides: name, job role (KB 06 §3), appearance, personality, diverse.
- Celebration and motion set direction (Rive), reduced-motion fallbacks.

**Out (and where it goes):**

- Name availability (P-1) → [`pending.md`](../context/project/pending.md), before buying a domain or publishing · screen wireframes → S07 · implementation of tokens and components in code → S08 · final Rive files and avatar parts art → S14, S28 (assets may be commissioned) · dark theme → phase 2 backlog.

## Product rules

- Name criteria and candidates (KB 17 §2–§3); feels like a video game, friendly, never childish (DESIGN.md).
- Guides: text only, one per world, roles of KB 06 §3, diverse.
- WCAG AA contrast; colour never the only signal (KB 16 §6).
- Celebrations ≤ 3 s, skippable (KB 09 §9).

## Design

Deliverables live in `docs/design/` (`DESIGN.md`, `assets/`, `guides.md`). Tokens are written as a table that S08 copies into CSS variables one to one.

## Decisions

- Light theme only in the MVP; flat illustration style; the 10 guides as proposed, same name in every season; the product is built with the current SVGs (user, 2026-12-31, D-77).
- The name goes on as Unblock, provisional; settling it moves out of this spec (user, 2026-12-31, D-77).
- Icons follow the approved logo (violet tile, white symbol), not the night background that `prompts.md` described before the logo was final.

## Tasks

1. [x] Name: goes on as Unblock, provisional (D-77).
2. [x] Personality + voice examples (KB 17 §4–§5), approved by the user on 2026-12-31.
3. [x] Visual direction, tokens and components: approved with the wireframes on 2026-12-25.
4. [x] Contrast recomputed from `tokens.css`; skill colours checked for colour blindness.
5. [x] PWA icons (incl. maskable safe zone) and Open Graph background. Logo and favicon were done.
6. [x] Illustration style; the 10 guides approved (P-2).
7. [x] Motion and celebration direction with reduced-motion fallbacks.
8. [x] Close-out.

## Acceptance criteria

- [x] AC1 — The state of the name is recorded, with what is left to settle and by when · *verify:* KB 17 §6, D-77, `pending.md`.
- [x] AC2 — Every token pair used for text passes WCAG AA · *verify:* contrast table in DESIGN.md.
- [x] AC3 — Icons exist in the required sizes, maskable icon passes a maskable preview · *verify:* files + screenshot.
- [x] AC4 — The 10 guides are defined and approved (P-2 closed) · *verify:* `guides.md` + KB README.
- [x] AC5 — DESIGN.md has everything S08 needs to theme Tailwind and shadcn without guessing · *verify:* review against S08 task list.

## Docs to update

- [x] KB 17 · KB 06 §3 (guide names) · KB README P-1/P-2 · `DESIGN.md` · `decisions.md` · CHANGELOG.

## Open questions

None. Answered on 2026-12-31 (D-77).

## Follow-ups

- S08 still describes a sidebar; the approved shell has a top bar and no sidebar (D-63). Fix its text before it moves to `Ready`.
- The 512 px icons weigh about 270 KB each because of the gradient; S09 can compress them if the install audit asks for it.

## Close-out

Closed on 2026-12-31.

| AC | Evidence (2026-12-31) |
| --- | --- |
| AC1 | KB 17 §6, D-77, row in `pending.md` |
| AC2 | 30 text pairs computed from `tokens.css`, 0 under 4.5; the lowest is W on its tint, 4.57. Borders and focus ring: 3.28 and 5.84 (minimum 3) |
| AC3 | Files read back at 192, 512, 512 and 180 px; maskable and Apple icons have no transparent pixel; previewed cropped to a circle and to the 80% safe zone, with the whole symbol inside |
| AC4 | `guides.md` approved by the user; P-2 closed in the KB README |
| AC5 | S08 tasks 4, 7 and 8 read against DESIGN.md: tokens in `tokens.css`, three fonts of Google Fonts, shell in wireframe `01`, states in `02`, welcome in `03`, Open Graph background |

**Deviations:**

- AC1 asked for the final name with its availability evidence; the user chose to go on with a provisional name (D-77), so the criterion changed.
- Tokens are not repeated as a table in DESIGN.md: `tokens.css` is the only source and S08 copies it.
- No second visual direction or moodboard: the user had already approved the one in the wireframes.
- Celebrations are defined for Motion with the current SVGs; there are no Rive files until the final art exists.

**Simplicity check:** nothing outside the scope. The icons were made with a throwaway script; no dependency was added.
