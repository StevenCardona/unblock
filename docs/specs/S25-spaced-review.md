# S25 — Spaced repetition and review

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M4 — The path ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web · repo (e2e) |
| Branch | `spec/s25-spaced-review` |
| Depends on | S24 |
| Product (KB) | KB 07 §4; KB 05 §2 (`PHRASE_REVIEW`) |
| Read first | [`backend/architecture.md`](../context/backend/architecture.md) §5, [`frontend/player.md`](../context/frontend/player.md), [`engineering/dependencies.md`](../context/engineering/dependencies.md) |

## Goal

Key phrases of each stage and every new error become review cards scheduled with FSRS. Due cards appear in the daily plan and in a review session played with the player, where `PHRASE_REVIEW` rotates its format (complete, choose, write, say). The score maps to an FSRS rating and reschedules the card. E2E flow 4 runs in CI.

## Scope

**In:**

- Table `srs_items` (source: `key_phrase`, `error`, `saved`, `glossary`; FSRS state fields).
- Dependency `ts-fsrs` (new package, justified in `dependencies.md`).
- Rules: score → rating (< 60 Again · 60–79 Hard · 80–94 Good · ≥ 95 Easy); format rotation per card.
- Use cases: add cards from a finished stage (key phrases) and from new errors (reactions), start review session (due cards, size from the plan), next card (generates a `PHRASE_REVIEW` via S16 in the rotated format), grade → reschedule.
- Plan integration: review items in `daily_plan_items` become playable.
- Web: `modules/review` — review entry from the plan card, `ReviewSessionScreen` with the player, short summary at the end.
- E2E flow 4 (due card → review session → rescheduled).

**Out (and where it goes):**

- Cards from saved ⭐ items → S32 · cards from favourite glossary words → S31 (they call the "add card" use case).

## Product rules

- FSRS with `ts-fsrs`; card sources; rotating format; rating mapping (KB 07 §4).
- Review counts for mastery (KB 04 §4).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/me/review/summary` | session | placement confirmed | `reads` | Due count today, next due date |
| `POST /api/review-sessions` | session | placement confirmed; cards due (`review.nothing_due`) | `writes` | Starts a session with up to N due cards |
| `POST /api/review-sessions/:sessionId/next` | session | owner | `ai` | Creates the next card attempt |
| `POST /api/review-sessions/:sessionId/finish` | session | owner | `writes` | Summary; marks the plan item done |

Grading reuses the attempt submit (S16/S17); rescheduling runs on the graded reaction.

### Data

`srs_items`; review sessions use `learning_sessions` with kind `review` (data-model §5). Settings: rating thresholds, max cards per session.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/review/[sessionId]` (focus) | Prefetch session | `ReviewSessionScreen`, `ExercisePlayer`, `ReviewSummary` | new row |

## Decisions

## Tasks

1. [ ] Add `ts-fsrs` (version pinned in the catalog) + tables + migration.
2. [ ] Rules + tests (rating edges, rotation).
3. [ ] Reactions: stage finished → key-phrase cards; new errors → error cards (no duplicates per category example).
4. [ ] Session use cases + routes + tests with a fixed clock (due today, rescheduled).
5. [ ] Web review flow from the plan card; summary.
6. [ ] E2E flow 4 + CI; SEO row.
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — Finishing a stage creates one card per key phrase; a new error creates a card with its correction · *verify:* tests.
- [ ] AC2 — Rating mapping follows KB 07 §4 at each edge and reschedules with FSRS · *verify:* tests.
- [ ] AC3 — The same card is shown in a different format on consecutive reviews · *verify:* test.
- [ ] AC4 — Due cards appear in the plan and can be played to the summary · *verify:* manual + e2e.
- [ ] AC5 — E2E flow 4 passes locally and in CI · *verify:* CI run.

## Docs to update

- [ ] `data-model.md` §5 · `api-access.md` · `engineering/dependencies.md` · `seo-registry.md` · `engineering/testing.md` · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
