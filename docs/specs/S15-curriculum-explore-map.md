# S15 — Curriculum and explore map

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web · repo (e2e) |
| Branch | `spec/s15-curriculum-explore-map` |
| Depends on | S13, S14, S06 (guides) |
| Product (KB) | KB 06 §1–§3, §5–§6; KB 04 §3.1, §5 (map level); KB 16 §3–§4 #9–#10; D-08 |
| Read first | [`frontend/routing-and-rendering.md`](../context/frontend/routing-and-rendering.md) §2, [`frontend/feature-access.md`](../context/frontend/feature-access.md), [`engineering/testing.md`](../context/engineering/testing.md) §4 |

## Goal

The curriculum structure exists as data — seasons, the 10 worlds, their guides, 5 stages + final challenge per world, can-do statements, role scenarios and tips — and a new learner who finished onboarding sees the 2D map and the world pages in **explore mode**: everything visible, playable things locked, with the placement CTA always visible. The first critical e2e flow runs in CI.

## Scope

**In:**

- Tables `seasons`, `worlds`, `world_guides`, `stages`, `can_do_statements`, `role_scenarios`, `tips`, `error_categories` (catalog needed later by grading; seeded now).
- Seeds: seasons A1–C1 (A1, A2, B1 with content; B2, C1 structure only), 10 worlds per season, guides (from S06), 5 stages + final challenge per world, can-do statements for A1–B1, role scenarios (KB 06 §5 examples + per role), tips (KB 06 §6), error categories (KB 07 §3).
- API `curriculum` (+ read of progress state): map view and world view with lock state and reason (`explore_mode` before placement).
- World order per learner from onboarding goals/contexts (rule below); "First Day" first in A1 and A2.
- Web: `/map` (2D map with season, worlds, path, avatar, placement CTA card) and `/map/worlds/[worldKey]` (guide intro with base line, stages with stars/locks, final challenge, placeholder for world concepts).
- Playwright set-up and **e2e flow 1** (welcome → email sign-up → code → onboarding → explore map); CI `e2e` job (Postgres + pgvector service, fake AI, console email).

**Out (and where it goes):**

- Unlocks, stars and progress after placement → S22, S23 · today's plan card → S24 · guide lines personalised with `tone.chat` → S26 · concepts of the world → S30 · quests and top-bar stats → S27, S28 · admin editing → S40.

## Product rules

- Structure season → world → stage (+ final challenge); 5 stages + final challenge per world, configurable (KB 06 §1).
- Spiral curriculum: same 10 contexts per season (KB 06 §2); MVP loads A1, A2, B1 can-dos complete (KB 06 §2).
- Guides: one per world, text only, max 2 sentences, base lines per moment and language (KB 06 §3).
- Explore mode: map with locked worlds, guides, Study, profile, store and gems visible; placement CTA always visible; no forced redirect (KB 04 §3.1, D-08).
- Map level = highest level reached by at least 2 skills (KB 04 §5) — before placement there is no map level.
- Routes in English, labels in the UI language (KB 16 §3).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/map` | session | onboarding completed | `reads` | Current season, ordered worlds with status (`locked` + reason, `available`, `in_progress`, `completed`), stage counts, guide summary, `isExploreMode` |
| `GET /api/worlds/:worldKey` | session | onboarding completed | `reads` | World detail: guide (name, role, illustration, intro base line), stages with status/stars/lock reason, final challenge |

### Data

Curriculum tables of data-model §3. Content seeds under `packages/db/src/seeds/curriculum/` with KB citations; can-do texts es/en.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/map` | Metadata (`noindex`), prefetch map | `MapScreen`, `SeasonMap` (dynamic import), `WorldNode`, `PlacementCallToAction`, `AvatarFigure` | `/map` |
| `/map/worlds/[worldKey]` | Metadata with world name, params validation, prefetch world | `WorldScreen`, `GuideIntro`, `StageList`, `FinalChallengeCard` | `/map/worlds/[worldKey]` |

## Decisions

- Map rendering technique (SVG + Motion vs canvas) chosen for accessibility (keyboard focus on worlds) and performance; loaded with `next/dynamic`.

## Tasks

1. [ ] Agree with the user how the A1–B1 can-do statements and role scenarios are produced (AI draft with `content.draft` + user review, or hand-written) — see open questions.
2. [ ] Tables + migration + seeds (curriculum, guides, tips, error categories) with KB citations.
3. [ ] World ordering rule (pure, tested) and lock-state rule for explore mode.
4. [ ] Use cases + routes + tests.
5. [ ] Map and world screens with explore-mode locks and the CTA; guide intro.
6. [ ] Playwright set-up, flow 1, CI `e2e` job.
7. [ ] Messages, SEO and feature-access rows; manual check at all widths, es/en.
8. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — After onboarding the learner sees the map with the 10 worlds of the season, all playable items locked with "Haz tu prueba de nivel…" · *verify:* manual + e2e.
- [ ] AC2 — World page shows the guide, 5 stages + final challenge, each locked with the reason · *verify:* manual.
- [ ] AC3 — World order follows the agreed rule; First Day is first in A1/A2 · *verify:* rule tests.
- [ ] AC4 — Seeds load A1–B1 can-dos and run twice without changes · *verify:* seed run twice.
- [ ] AC5 — E2E flow 1 passes locally and in CI · *verify:* CI run.
- [ ] AC6 — Map is keyboard navigable and correct at 360 px and desktop · *verify:* screenshots.

## Docs to update

- [ ] `data-model.md` §3 · `api-access.md` · `feature-access.md` · `seo-registry.md` · `delivery/ci.md` (e2e live) · CHANGELOG.

## Open questions

- In explore mode (no map level yet), which season is shown? Proposal: the season of the onboarding hypothesis' map level, else A1. `[por confirmar]`
- World ordering: KB 06 §1 says goals and contexts move worlds up but gives no formula. Proposal: score each world by matching contexts (×2) and goals (×1), stable sort, First Day pinned first in A1–A2. `[por confirmar]`
- Who produces the A1–B1 can-do texts and role scenarios, and with which source (CEFR/GSE)? (Content volume risk R-7.)

## Follow-ups

## Close-out
