# S07 — UX wireframes

| Field | Value |
| --- | --- |
| Status | Done |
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

- Format: HTML wireframes in `docs/design/wireframes/` with a review bar (states, widths 1440/768/360, sheet with route, endpoint, access, SEO, spec).
- Study: one sub-route per section (D-63).
- Placement: full screen is requested at the start; the test continues without it where the browser does not allow it (D-63).
- Learner shell: top bar without sidebar, mobile bottom bar Mapa · Estudio (D-63).

## Tasks

1. [x] Agree the format and a review cadence with the user (batches by milestone: M2 screens first).
2. [x] App shell + global states (offline, error, maintenance, not found, blocked account).
3. [x] Public welcome, legal pages, auth screens (S11).
4. [x] Onboarding (all question types), avatar builder, map with explore mode, world screen, gems tutorial.
5. [x] Player (all types and states), placement flow and results radar, stage results, review session.
6. [x] Study (all sections), concept screen, profile, achievements, store, settings (all sections), notifications permission and iPhone guide, install prompt, celebrations.
7. [x] Update the SEO registry and feature-access docs with any route or state change.
8. [x] User approval per batch; close-out with links.

## Acceptance criteria

- [x] AC1 — Each screen of the scope has desktop + mobile wireframes with loading, empty, error and success states · *verify:* checklist in the close-out.
- [x] AC2 — Each wireframe names its route, data source and access/locked states · *verify:* review.
- [x] AC3 — The user approved every batch · *verify:* approval noted per batch.
- [x] AC4 — Study routes and the placement full-screen choice are decided and written in KB 05/16 and the SEO registry · *verify:* docs diff.

## Docs to update

- [x] `docs/design/wireframes/` · KB 05 §4 · KB 16 §3–§4 · `frontend/seo-registry.md` · `frontend/feature-access.md` (no change needed) · CHANGELOG → first entry in S01, which creates the file.

## Open questions

None. Resolved 2026-12-25: format (HTML), Study sub-routes and placement full screen as drawn (D-63).

## Follow-ups

## Close-out

**2026-12-25** · The user reviewed and approved every wireframe as drawn, together with the design system and the final logo.

- **Delivered:** 39 learner screens (`01`–`39`) and, ahead of scope, 8 admin screens (`a01`–`a08`, reviewed again when S38–S44 start), in [`../design/wireframes/`](../design/wireframes/index.html). Each one has a sheet with route, data source, access and SEO key, and opens at 1440, 768 and 360 px.
- **AC1:** every screen has its main states; screens that load data in the page (map, world, study, profile, legal, admin lists…) draw loading, empty and error views. *Deviation:* forms, player steps and static pages without a dedicated loading or error view use the shared patterns of `02-global-states` and the skeleton / empty / error rule of DESIGN.md; the UI spec applies them.
- **AC2:** route, endpoint and access are in each sheet (viewer). **AC3:** approval on 2026-12-25 (single batch). **AC4:** KB 05 §4, KB 16 §3–§4, seo-registry and routing-and-rendering updated (D-63).
- **Deviations:** drafted before S06 closed (S06 stays open for name availability, the guides P-2, PWA icons and illustration direction); one review batch instead of one per milestone; done on `main` before the git workflow exists (S01).
- **Items left in the wireframes** as `[por confirmar en S<NN>]` belong to the spec named in each and are settled there.
- **Simplicity check:** nothing outside the scope except the admin screens, kept as a starting point for S38.
