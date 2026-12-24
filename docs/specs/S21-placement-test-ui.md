# S21 — Placement test UI

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M3 — Exercises and placement ([roadmap](../context/project/roadmap.md)) |
| Areas | web · repo (e2e) |
| Branch | `spec/s21-placement-test-ui` |
| Depends on | S18, S19, S20 |
| Product (KB) | KB 04 §3; KB 16 §4 #11 (placement screens) |
| Read first | [`frontend/player.md`](../context/frontend/player.md), [`engineering/testing.md`](../context/engineering/testing.md) §4 |

## Goal

The learner starts the placement test from the explore-mode CTA, goes through the preparation step and the four sections with the player, can leave between sections and resume, and ends on a result screen with the radar, sublevel and "puedes…" per skill, strength, focus and first errors. "Ver mi camino" confirms and leaves explore mode. E2E flow 2 runs in CI.

## Scope

**In:**

- `modules/placement`: `PlacementIntroScreen` (what to expect, ~10–12 min, headphones and quiet place), `PlacementSectionScreen` (section intro + player loop), `PlacementResultScreen` (`SkillRadar`, `SkillLevelCard`, strength/focus, first errors, "Ver mi camino").
- Preparation step: audio test + `MicCheck` (S20); mic failure path per S18's open question.
- Resume: `GET /api/placement-tests/current` decides where the learner lands.
- Leave flow: confirm dialog explaining "si sales a mitad de sección, se reinicia".
- After confirm: map refetch (explore mode off), redirect to `/map`.
- E2E flow 2 (placement with fake AI and a recorded audio fixture).

**Out (and where it goes):**

- XP/gems celebration on confirm → S27/S28 · unlocked first stage visuals → S23.

## Product rules

- Structure and order, Listening max 2 plays, Writing no paste/spell-check, Speaking recorded (KB 04 §3.2).
- Result screen contents (KB 04 §3.5).
- Leave and resume rules (KB 04 §3.6).

## Design

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/placement` | Metadata (`noindex`), prefetch current test | `PlacementIntroScreen` | `/placement` |
| `/placement/sections/[section]` (focus) | Params validation, prefetch test | `PlacementSectionScreen`, `ExercisePlayer` | `/placement/sections/[section]` |
| `/placement/result` | Prefetch result | `PlacementResultScreen`, `SkillRadar` | `/placement/result` |

## Decisions

- Radar drawn with SVG in the module (no chart library) unless S06 chose one.

## Tasks

1. [ ] Intro, preparation step, section screen with the player loop.
2. [ ] Leave/resume flow; mic-failure path.
3. [ ] Result screen with radar and copy es/en.
4. [ ] Confirm → refetch map → redirect.
5. [ ] E2E flow 2 + CI.
6. [ ] SEO rows, feature-access row (`placement_retake`); manual check 360 px and desktop, es/en.
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — A learner completes the test from the CTA to the result screen with real providers · *verify:* manual run.
- [ ] AC2 — Closing the app between sections and reopening resumes at the next section · *verify:* manual + e2e step.
- [ ] AC3 — Result screen shows the KB 04 §3.5 contents · *verify:* screenshot.
- [ ] AC4 — "Ver mi camino" ends explore mode and the map no longer shows the placement CTA as the only action · *verify:* manual.
- [ ] AC5 — E2E flow 2 passes locally and in CI · *verify:* CI run.

## Docs to update

- [ ] `seo-registry.md` · `feature-access.md` · `engineering/testing.md` (flow 2 live) · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
