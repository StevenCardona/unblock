# S19 — Exercise player

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M3 — Exercises and placement ([roadmap](../context/project/roadmap.md)) |
| Areas | web · contracts |
| Branch | `spec/s19-exercise-player` |
| Depends on | S16, S17, S07 (player wireframes) |
| Product (KB) | KB 05 §2–§4; KB 16 §2, §4 #12 (player) |
| Read first | [`frontend/player.md`](../context/frontend/player.md), [`frontend/data-and-state.md`](../context/frontend/data-and-state.md) §4, [`frontend/ui-and-accessibility.md`](../context/frontend/ui-and-accessibility.md) |

## Goal

One reusable exercise player in the `(focus)` layout renders every non-spoken MVP type from its content schema, runs the timers, plays audio with the replay limit, sends integrity signals, submits, waits for grading and shows the KB feedback. Placement (S21), stages (S23) and review (S25) embed it; they only provide the sequence of attempts.

## Scope

**In:**

- `(focus)` layout: no tabs, minimal header (close with confirm, progress), safe areas.
- `modules/player`: `ExercisePlayer`, `usePlayerStore` (Zustand, listed store), view per type — `LISTEN_CHOICE`, `LISTEN_EXPLAIN`, `READ_CHOICE`, `TRUE_FALSE`, `DICTATION`, `SENTENCE_BUILD`, `WRITE_TASK` — and the shared `TimerBar`, `AudioPlayer` (replay counter), `AnswerFooter`, `FeedbackPanel` (score split, good point, corrections, corrected version, retry, 👍/👎 with reason).
- Integrity hooks: visibility/blur, paste blocked and `spellcheck=false` where the type says, typing anomaly signal; posted to the integrity endpoint.
- Grading wait for open types: polling with backoff, friendly failure message.
- Dev-only harness route to play any attempt id (not built in production).

**Out (and where it goes):**

- Recording and spoken views → S20 · session flows (placement, stage, review) → S21, S23, S25 · save ⭐ from feedback → S32 · concept links in feedback → S30 · XP shown in feedback → S27.

## Product rules

- Per-type behaviour, timers and replay limits (KB 05 §2); answer keys come only in the graded result (S16).
- Feedback content and order (KB 05 §3); correction count by style (KB 07 §6, default 3).
- Practice integrity: first time a gentle warning, never blocks (KB 05 §4).
- Player copy: short, encouraging, `tú` (KB 16 §2).

## Design

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `(focus)` layout | `noindex`, focus shell | `FocusShell` | — |
| `/dev/player/[attemptId]` (dev only) | Harness | `ExercisePlayer` | not registered (dev) |

Uses S16/S17 endpoints only: get attempt, audio URL, submit, integrity events, retry, rating.

## Decisions

- View registry: a typed map `exerciseType → View` in the player module (no dynamic strings); adding a type = schema + view + test.

## Tasks

1. [ ] Focus layout and `ExercisePlayer` skeleton with the store (state machine: loading → answering → submitting → grading → feedback).
2. [ ] Views for the 7 non-spoken types + shared components.
3. [ ] Timers (client display; server is the authority) and audio replay counter.
4. [ ] Integrity hooks + gentle warning.
5. [ ] Feedback panel, retry, rating.
6. [ ] Component tests per view and for the state machine; harness route.
7. [ ] Manual check: keyboard only, screen reader labels, 360 px and desktop, es/en.
8. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — Each non-spoken type renders from a real generated exercise and submits a valid answer · *verify:* harness + component tests.
- [ ] AC2 — Audio cannot be played beyond its limit; the counter is visible · *verify:* manual.
- [ ] AC3 — Leaving the tab sends an integrity event and shows the gentle warning once · *verify:* manual + test.
- [ ] AC4 — Open answers show "calificando…" then the feedback; a failed grading shows the friendly message · *verify:* manual with fake failure.
- [ ] AC5 — The player is fully usable with keyboard and matches the S07 wireframes at 360 px and desktop · *verify:* screenshots.

## Docs to update

- [ ] `frontend/player.md` (view registry) · `frontend/data-and-state.md` (store) · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
