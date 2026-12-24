# S07 — UX wireframes

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M1 — Look and shell ([roadmap](../context/project/roadmap.md)) |
| Areas | design |
| Branch | `spec/s07-ux-wireframes` |
| Depends on | S06 |
| Product (KB) | KB 16 §1–§6 (screens, navigation, player rules, accessibility), KB 03, KB 04 §3, KB 05 §3–§4, KB 08, KB 09, KB 10 §1 |
| Read first | [`frontend/routing-and-rendering.md`](../context/frontend/routing-and-rendering.md), [`frontend/feature-access.md`](../context/frontend/feature-access.md), [`frontend/player.md`](../context/frontend/player.md) |

## Goal

Every MVP screen of KB 16 §4 is drawn with its states — loading, empty, error, success — at desktop and mobile width, using the S06 visual system. UI specs can then be marked `Ready` against approved wireframes, and no screen is designed while coding.

## Scope

**In:**

- Wireframes (mid-fidelity, in the brand style) in `docs/design/wireframes/`, one file per screen or flow, desktop (1440) and mobile (360).
- Screens 1–21 of KB 16 §4 except 13 (level exam, phase 2), plus: the app shell (sidebar, bottom nav, top bar), the explore-mode locks, the gems tutorial overlay, celebrations, the install prompt and iPhone guide, the push permission explanation, locked states of [`feature-access.md`](../context/frontend/feature-access.md).
- The player: every MVP exercise type (answering, timeout warning, submitted, grading wait, feedback with corrections and pronunciation marks), exit confirmation, mic check and "No puedo hablar ahora", stage results.
- Study sub-section navigation decision (tabs vs sub-routes) and the resulting routes.
- Pending choices: full-screen request in the placement test (KB 05 §4 `[por confirmar en S07]`).

**Out (and where it goes):**

- Admin wireframes → drawn at the start of S38–S44 (simple, desktop only).
- Public landing pages beyond welcome → backlog (SEO candidates).

## Product rules

- Desktop first, perfect at 360 px; mobile bottom navigation and thumb-reachable actions (KB 16 §1, §3).
- Focus mode for the player; timer with 10 s warning; shortcuts; recorder UX (KB 16 §5).
- States for every screen (KB 16 §4 last line); copy tone (KB 16 §7).
- Explore mode shows everything with locks and the placement CTA, never a redirect (D-08).

## Design

Format: the tool the user prefers (Figma, Penpot, Excalidraw) exported as PNG + a link, or HTML wireframes built with the `frontend-design` skill. Each wireframe file states: route, data shown (from which API), states, interactions, SEO title key, access row.

## Decisions

- Study: sub-routes or tabs (affects the SEO registry and routes).
- Placement full-screen request: yes or no.

## Tasks

1. [ ] Agree the format and a review cadence with the user (batches by milestone: M2 screens first).
2. [ ] App shell + global states (offline, error, maintenance, not found, blocked account).
3. [ ] Public welcome, legal pages, auth screens (S11).
4. [ ] Onboarding (all question types), avatar builder, map with explore mode, world screen, gems tutorial.
5. [ ] Player (all types and states), placement flow and results radar, stage results, review session.
6. [ ] Study (all sections), concept screen, profile, achievements, store, settings (all sections), notifications permission and iPhone guide, install prompt, celebrations.
7. [ ] Update the SEO registry and feature-access docs with any route or state change.
8. [ ] User approval per batch; close-out with links.

## Acceptance criteria

- [ ] AC1 — Each screen of the scope has desktop + mobile wireframes with loading, empty, error and success states · *verify:* checklist in the close-out.
- [ ] AC2 — Each wireframe names its route, data source and access/locked states · *verify:* review.
- [ ] AC3 — The user approved every batch · *verify:* approval noted per batch.
- [ ] AC4 — Study routes and the placement full-screen choice are decided and written in KB 05/16 and the SEO registry · *verify:* docs diff.

## Docs to update

- [ ] `docs/design/wireframes/` · KB 05 §4 · KB 16 §4 (study routes) · `frontend/seo-registry.md` · `frontend/feature-access.md` · CHANGELOG.

## Open questions

- Preferred wireframe tool.

## Follow-ups

## Close-out
