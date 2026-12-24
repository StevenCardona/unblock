# S06 — Brand and visual system

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M1 — Look and shell ([roadmap](../context/project/roadmap.md)) |
| Areas | design · docs |
| Branch | `spec/s06-brand-visual-system` |
| Depends on | — (can run in parallel with M0 work if the user wants; merged in order) |
| Product (KB) | KB 17 (all), KB 06 §3 (guides), KB 01 §6 and KB 16 §7 (tone), KB 09 §9 (celebrations) |
| Read first | [`../design/DESIGN.md`](../design/DESIGN.md), [`frontend/ui-and-accessibility.md`](../context/frontend/ui-and-accessibility.md) |

## Goal

The product has its definitive name and a visual system ready for code: brand personality, logo and icons, design tokens with checked contrast, illustration and motion direction, and the 10 world guides defined. Closes P-1 and P-2.

## Scope

**In:**

- Name decision with an availability check (domain, social handles, trademark search at SIC classes 41 and 9/42) — the user decides.
- Brand personality (3 adjectives), voice examples ("así sí / así no") added to KB 17.
- Logo (mark + wordmark), favicon, PWA icons (192, 512, maskable) and an OG image template, in `docs/design/assets/`.
- Tokens in `DESIGN.md`: colours (brand, surfaces, text, success, warning, danger, skill colours L/S/R/W), typography (web fonts available through `next/font`), spacing, radii, shadows, motion durations; light theme (dark theme decision).
- Component direction: buttons, inputs, cards, chips, progress bars, timer, recorder, audio player, feedback panel, stars, streak/gems badges, toasts, dialogs, empty states.
- Illustration style for map, worlds, avatar parts and guides; the 10 guides: name, job role (KB 06 §3), appearance, personality, diverse.
- Celebration and motion set direction (Rive), reduced-motion fallbacks.

**Out (and where it goes):**

- Screen wireframes → S07 · implementation of tokens and components in code → S08 · final Rive files and avatar parts art → S14, S28 (assets may be commissioned) · rename of "Unblock" across the repo → a `chore/` PR right after this spec.

## Product rules

- Name criteria and candidates (KB 17 §2–§3); feels like a video game, friendly, never childish (DESIGN.md).
- Guides: text only, one per world, roles of KB 06 §3, diverse.
- WCAG AA contrast; colour never the only signal (KB 16 §6).
- Celebrations ≤ 3 s, skippable (KB 09 §9).

## Design

Deliverables live in `docs/design/` (`DESIGN.md`, `assets/`, `guides.md`). Tokens are written as a table that S08 copies into CSS variables one to one.

## Decisions

- Dark theme: in or out of the MVP (decide here).
- Illustration style: flat, pixel art, chibi or isometric 2D (KB 17 §4.5).

## Tasks

1. [ ] Shortlist 3–5 names with the KB 17 criteria; check domains, handles and the SIC trademark database; present to the user.
2. [ ] User picks the name; record it in KB 17 and `decisions.md` (supersedes D-30).
3. [ ] Personality + voice examples (KB 17, KB 16 §7 references).
4. [ ] Moodboard and two visual directions (using the `frontend-design` skill); user picks one.
5. [ ] Tokens table with contrast checks (AA) for every text/background pair; skill colours distinguishable for colour-blind users (with icons/labels as backup).
6. [ ] Logo, favicon, PWA icons (incl. maskable safe zone), OG image template.
7. [ ] Illustration style sheet; the 10 guides (`docs/design/guides.md`) — user approves (P-2).
8. [ ] Motion and celebration direction with reduced-motion fallbacks.
9. [ ] Close-out; open the rename `chore/` PR if the name changed.

## Acceptance criteria

- [ ] AC1 — Name chosen by the user with the availability evidence recorded · *verify:* KB 17 + decision row.
- [ ] AC2 — Every token pair used for text passes WCAG AA · *verify:* contrast table in DESIGN.md.
- [ ] AC3 — Icons exist in the required sizes, maskable icon passes a maskable preview · *verify:* files + screenshot.
- [ ] AC4 — The 10 guides are defined and approved (P-2 closed) · *verify:* `guides.md` + KB README.
- [ ] AC5 — DESIGN.md has everything S08 needs to theme Tailwind and shadcn without guessing · *verify:* review against S08 task list.

## Docs to update

- [ ] KB 17 · KB 06 §3 (guide names) · KB README P-1/P-2 · `DESIGN.md` · `decisions.md` · CHANGELOG.

## Open questions

- Will illustrations and Rive animations be made in-house, AI-assisted or commissioned? (Affects timing of S14 and S28.)
- Budget for domain and trademark registration.

## Follow-ups

## Close-out
