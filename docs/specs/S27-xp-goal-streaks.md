# S27 — XP, daily goal and streaks

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M5 — Motivation ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s27-xp-goal-streaks` |
| Depends on | S22, S24, S25 |
| Product (KB) | KB 09 §1–§3; KB 07 §2 (day completed); KB 16 §4 (top bar) |
| Read first | [`backend/architecture.md`](../context/backend/architecture.md) §5–§6, [`backend/jobs.md`](../context/backend/jobs.md) |

## Goal

Learning earns XP through an append-only ledger; each learner has a daily XP goal from their daily minutes that completes the day's plan; and a streak counts local days with at least one stage or a review session of ≥ 5 cards, using a saved streak freeze automatically when a day is missed. The top bar shows XP progress to the goal and the streak.

## Scope

**In:**

- Tables `xp_ledger` (amount, reason, reference, local date), goal columns on `daily_plans` (target XP, earned XP, met at), `streaks` (current, longest, last counted date, freezes available ≤ 2), `streak_events` (`earned`, `frozen`, `lost`, `repaired`, `paused`).
- Rules (pure, table-tested): XP per action (KB 09 §2 table); daily goal by minutes (25/50/100/150); day counts (stage passed or completed? see open question — or review session ≥ 5 cards); streak step at local midnight (count, use freeze, lose); milestones 3/7/30/100/365 emitted as events.
- Reactions: attempt graded, stage finished, final challenge passed, review card graded, review session finished, placement confirmed (50 XP, backfill for earlier confirmations) → XP; XP → daily goal; goal met → plan `completed` (S24) and event `daily_goal.met`.
- Job `streaks.rollover` (hourly, learners whose local midnight passed): count/freeze/lose.
- Web: `TopBar` stats (XP ring to goal, streak flame with count), XP chips on stage/review results and feedback, streak detail sheet (current, longest, freezes).

**Out (and where it goes):**

- Gems for goal and streak milestones, celebrations → S28 · buying freezes, repair, vacation mode → S29 · XP from concept quizzes → S30 · XP from quests → S28 · level-exam XP → backlog.

## Product rules

- XP values and daily goal; XP is never spent (KB 09 §1–§2).
- Day completed when the daily XP goal is met (KB 07 §2).
- Streak day, freezes (max 2, used only on a missed day), local timezone (KB 09 §3).
- Every streak change stored in `streak_events` (KB 09 §3).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/me/stats` | session | onboarding completed | `reads` | Total XP, today's XP and goal, streak (current, longest, freezes, today counted), gems (from S28) |
| `GET /api/me/streak` | session | onboarding completed | `reads` | Streak detail + last 30 days of events |

### Data

Tables above (data-model §5, §7). Settings: every XP value, goal per minutes, streak milestones, max freezes.

### Jobs · AI

`streaks.rollover` (cron hourly, per-timezone batch, idempotent per learner and date).

### Web

`TopBar` in the `(app)` layout (module `progress` public components); results/feedback XP chips; `StreakSheet`.

## Decisions

- Balances are derived from the ledger and cached in the parent row inside the same transaction (same pattern as gems, KB 09 §4).

## Tasks

1. [ ] Tables + migration.
2. [ ] Rules + tests (every XP row, goal per minutes, streak step incl. freeze and timezone edges).
3. [ ] Reactions + backfill of placement XP; idempotency by reference.
4. [ ] Rollover job with fixed-clock tests (Bogotá, Mexico City, Madrid; DST change).
5. [ ] Routes + tests; top bar + chips + streak sheet.
6. [ ] Manual check 360 px/desktop, es/en; close-out.

## Acceptance criteria

- [ ] AC1 — Each action of KB 09 §2 (except later specs') writes the right XP once, even if the event is processed twice · *verify:* tests.
- [ ] AC2 — Reaching the goal marks the day's plan completed · *verify:* test + manual.
- [ ] AC3 — A missed day uses a freeze if available, otherwise loses the streak, at the learner's local midnight · *verify:* job tests.
- [ ] AC4 — Streak milestones emit events at 3/7/30/100/365 · *verify:* tests.
- [ ] AC5 — Top bar shows XP to goal and streak and updates after a stage · *verify:* manual.

## Docs to update

- [ ] `data-model.md` §5, §7 · `api-access.md` · `jobs.md` · CHANGELOG.

## Open questions

- "Completa al menos un paso" for the streak: does a failed stage (< 70) count? Proposal: a finished stage session counts, passed or not (it rewards effort). `[por confirmar]`

## Follow-ups

## Close-out
