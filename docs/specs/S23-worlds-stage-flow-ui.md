# S23 — Worlds and stage flow UI

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M4 — The path ([roadmap](../context/project/roadmap.md)) |
| Areas | web · repo (e2e) |
| Branch | `spec/s23-worlds-stage-flow-ui` |
| Depends on | S22, S19, S20 |
| Product (KB) | KB 06 §3–§6; KB 04 §5; KB 16 §4 #9–#12 |
| Read first | [`frontend/player.md`](../context/frontend/player.md), [`frontend/routing-and-rendering.md`](../context/frontend/routing-and-rendering.md) |

## Goal

The learner plays the path end to end: from the map, opens a world, starts a stage, sees the context and key phrases from the guide, does the exercises in the player, gets the stage result (score, stars, retry or continue), and comes back to a map that shows progress and the next unlocked stage. The final challenge completes the world. E2E flow 3 runs in CI.

## Scope

**In:**

- `modules/stage`: `StageIntroScreen` (guide + context + key phrases with audio), session loop with the player, `StageResultScreen` (score, stars, "Casi…" retry, continue, tip), final-challenge variant.
- Map and world screens with real progress: stars per stage, current stage highlight, locked reasons, completed worlds, season change, replay mode.
- Guide lines from base lines per moment (intro, stage start, result, world completed).
- Skill-level messages: calibration and promotion toasts (from `GET /api/me/skills` changes); ".3 — examen Próximamente" state.
- E2E flow 3 (stage played to the result with the fake AI).

**Out (and where it goes):**

- XP/gems on the result and celebrations → S27/S28 · personalised guide lines → S26 · concepts in the stage → S30 · save ⭐ → S32.

## Product rules

- Stage flow and anatomy (KB 06 §4); result rules and retry copy (KB 04 §5).
- Guides: max 2 sentences, per moment (KB 06 §3).
- Tips shown without repeating (KB 06 §6).

## Design

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/map/worlds/[worldKey]/stages/[stageId]` | Metadata with stage title, params validation, prefetch stage + session | `StageIntroScreen` | new row |
| `/stage-sessions/[sessionId]` (focus) | Prefetch session | `StageSessionScreen`, `ExercisePlayer` | new row |
| `/stage-sessions/[sessionId]/result` (focus) | Prefetch result | `StageResultScreen` | new row |

## Decisions

## Tasks

1. [ ] Stage intro with key-phrase audio (cached TTS).
2. [ ] Session loop + resume after closing the app.
3. [ ] Result screen incl. retry and final-challenge variant.
4. [ ] Map/world progress states, season change, replay.
5. [ ] Calibration/promotion messages; ".3 Próximamente".
6. [ ] E2E flow 3 + CI; SEO rows; manual check 360 px/desktop, es/en.
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — A learner plays a stage from the map to the result and sees the next stage unlocked · *verify:* manual + e2e.
- [ ] AC2 — A failed stage shows "Casi. Repasemos y vuelve a intentarlo" and retries with new exercises · *verify:* manual.
- [ ] AC3 — Closing the app mid-stage and reopening resumes the session · *verify:* manual.
- [ ] AC4 — Completing the final challenge marks the world completed on the map · *verify:* manual.
- [ ] AC5 — E2E flow 3 passes locally and in CI · *verify:* CI run.

## Docs to update

- [ ] `seo-registry.md` · `engineering/testing.md` (flow 3 live) · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
