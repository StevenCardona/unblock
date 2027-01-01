# S15 — Curriculum and explore map

| Field | Value |
| --- | --- |
| Status | In progress |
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
- Seeds: seasons A1–C1 (A1, A2, B1 with content; B2, C1 with their worlds as `draft`, without stages), 10 worlds per season, guides (from S06), 5 stages + final challenge per world, one can-do statement per world, sublevel and skill for A1–B1 (360), one scenario per role and world (140), tips (KB 06 §6), error categories (KB 07 §3).
- API `curriculum`: map view and world view with lock state and reason (`explore_mode` before placement).
- World order per learner from onboarding goals/contexts (rule below); "First Day" first in A1 and A2.
- Web: `/map` (2D map with season, worlds, path, avatar, placement CTA card) and `/map/worlds/[worldKey]` (guide intro with base line, stages with locks, final challenge).
- Playwright set-up and **e2e flow 1** (welcome → email sign-up → code → onboarding → explore map); CI `e2e` job (Postgres + pgvector service, fake AI, console email).

**Out (and where it goes):**

- The placement test itself → S21 (its button says that it is coming) · unlocks, stars, statuses and progress after placement → S22, S23 · today's plan card → S24 · guide lines personalised with `tone.chat` → S26 · concepts of the world → S30 · quests and top-bar stats → S27, S28 · admin editing → S40.

## Product rules

- Structure season → world → stage (+ final challenge); 5 stages + final challenge per world, configurable (KB 06 §1).
- Spiral curriculum: same 10 contexts per season (KB 06 §2); MVP loads A1, A2, B1 can-dos complete (KB 06 §2).
- Guides: one per world, text only, max 2 sentences, base lines per moment and language (KB 06 §3).
- Explore mode: map with locked worlds, guides, Study, profile, store and gems visible; placement CTA always visible; no forced redirect (KB 04 §3.1, D-08).
- Map level = highest level reached by at least 2 skills (KB 04 §5) — before placement there is no map level: the season shown comes from the same rule over the onboarding hypothesis, B1 at most (KB 06 §1).
- Routes in English, labels in the UI language (KB 16 §3).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/map` | session | onboarding completed | `reads` | Season level, worlds in the order of the learner with their lock reason, `isExploreMode` |
| `GET /api/worlds/:worldKey` | session | onboarding completed | `reads` | World detail: position in the season, guide (name, role, illustration, intro base line), stages and final challenge with their lock reason. Another season or an unknown key → 404 |

### Data

Curriculum tables of data-model §3. Content seeds under `packages/db/src/seeds/curriculum/` with KB citations; can-do texts es/en.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/map` | Metadata (`noindex`), prefetch map | `MapScreen`, `SeasonMap`, `WorldNode`, `PlacementCallToAction`, `AvatarFigure` | `/map` |
| `/map/worlds/[worldKey]` | Metadata with world name, prefetch world, 404 | `WorldScreen`, `GuideIntro`, `StagePath`, `PlacementCallToAction` | `/map/worlds/[worldKey]` |

## Decisions

- The map is a list of links over an SVG path: it reads and tabs in order, works without a canvas or an animation library, and is small enough to load with the page instead of with `next/dynamic`.
- Content written by Claude without an AI provider, with texts of our own guided by the CEFR; the user reviews it (D-89).
- The end-to-end tests start their own API and web on ports 5456 and 3802, and migrations accept a database on `localhost` for CI (D-90).

## Tasks

1. [x] Agree with the user how the A1–B1 can-do statements and role scenarios are produced: written by Claude, reviewed by the user.
2. [x] Tables + migration + seeds (curriculum, guides, tips, error categories) with KB citations.
3. [x] World ordering rule (pure, tested) and lock-state rule for explore mode.
4. [x] Use cases + routes + tests.
5. [x] Map and world screens with explore-mode locks and the CTA; guide intro.
6. [x] Playwright set-up, flow 1, CI `e2e` job.
7. [x] Messages, SEO and feature-access rows; manual check at all widths, es/en.
8. [ ] Close-out: `Done` when the `e2e` job passes on the pull request.

## Acceptance criteria

- [x] AC1 — After onboarding the learner sees the map with the 10 worlds of the season, all playable items locked with "Haz tu prueba de nivel…" · *verify:* manual + e2e.
- [x] AC2 — World page shows the guide, 5 stages + final challenge, each locked with the reason · *verify:* manual.
- [x] AC3 — World order follows the agreed rule; First Day is first in A1/A2 · *verify:* rule tests.
- [x] AC4 — Seeds load A1–B1 can-dos and run twice without changes · *verify:* seed run twice.
- [ ] AC5 — E2E flow 1 passes locally and in CI · *verify:* CI run.
- [x] AC6 — Map is keyboard navigable and correct at 360 px and desktop · *verify:* screenshots.

## Docs to update

- [x] `data-model.md` §3 · `api-access.md` · `feature-access.md` · `seo-registry.md` · `delivery/ci.md` (e2e live) · CHANGELOG.

## Open questions

None. The user approved on 2027-01-01 the season shown before the test, the order of the worlds (both in KB 06 §1) and who writes the content (D-89).

## Follow-ups

- The user reviews the content of A1–B1: can-do statements, stages, scenarios, tips and guide lines (`packages/db/src/seeds/curriculum/`). Corrections go to the seeds until S40 lets them be edited in the admin.
- S16 adds the exercise templates that each stage allows; S30 links concepts to `error_categories` and to the worlds.
- S21 replaces the notice of `PlacementButton` with the test. S22 adds the other lock reasons, and S23 the stars and statuses.
- B2 and C1 need their stages and can-do statements before a learner reaches them.
- S47: a learner who types `/map` before ending the onboarding is redirected, but the page already asked for its data and the web server logs `onboarding.required`. It must not count as an error when Sentry arrives.

## Close-out

Checked on 2027-01-01. Migration `0006` and the content are applied to the Neon `dev` branch.

| AC | Evidence (2027-01-01) |
| --- | --- |
| AC1 | Chrome with the real API, Spanish and English: 10 locked worlds, the character next to the first one and the placement button always visible; e2e flow 1 |
| AC2 | Chrome: guide with its role and first line, 5 stages and the final challenge, "Haz tu prueba de nivel para abrir estos pasos"; `curriculum.routes.test.ts` |
| AC3 | `order-worlds.test.ts`, `choose-season.test.ts`; in Chrome, the goal "interviews" and the context "client meetings" give First Day → Client Meeting → Job Interview |
| AC4 | `curriculum.routes.test.ts` seeds twice without changes and keeps what an admin edited; in Neon: 360 can-dos, 150 stages, 30 final challenges, 140 scenarios, 50 tips, 32 error categories, and no stage with a missing can-do |
| AC5 | `pnpm --filter @unblock/web e2e` passes locally against a production build. **CI: pending, it runs for the first time on the pull request** |
| AC6 | Chrome at 360, 768, 1024 and 1440 px: no overflow, no worlds that overlap, every target of 44 px or more; Tab follows the order of the map and Enter opens a world |

**Deviations from the wireframes:** today's plan, quests, streak, gems, glossary and concepts are not shown, because they arrive with their specs; the card "Mientras tanto" is only the link to the character.

**Also changed:** after confirming the email, a new account goes straight to the questions instead of through `/map`.

**Simplicity check:** one new package, Playwright, which this spec asked for. No animation library and no progress fields that nothing fills yet.
