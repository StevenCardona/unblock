# S28 — Gems, quests, achievements and celebrations

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M5 — Motivation ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s28-gems-quests-achievements` |
| Depends on | S27 |
| Product (KB) | KB 09 §1, §4–§6, §9; D-21 |
| Read first | [`backend/architecture.md`](../context/backend/architecture.md) §5–§6, [`frontend/ui-and-accessibility.md`](../context/frontend/ui-and-accessibility.md) (motion) |

## Goal

The learner earns gems for milestones, sees three daily quests that renew at local midnight, unlocks achievements, and gets short skippable celebrations for the KB moments. Gems are an append-only ledger with a cached wallet, never mixed with money.

## Scope

**In:**

- Tables `gem_transactions`, `gem_wallets`, `quests` (catalog), `user_quests` (per local date, progress), `achievements` (catalog), `user_achievements`.
- Seeds: quest catalog with the KB examples and their rules; achievement catalog (KB 09 §6).
- Rules (pure, table-tested): gems per event (KB 09 §4); quest selection (3 per day by level and need); quest progress per event; achievement conditions.
- Reactions: onboarding completed (initial 200, backfill), placement confirmed (100, backfill), stage passed (5, +5 first 3 stars), world completed (50), sublevel promoted (30), daily goal met (5), streak milestones (KB 09 §3), each quest (10) and all 3 (+20), achievements.
- Job `quests.daily` (hourly, learners whose local midnight passed) assigns 3 quests.
- Web: gems in the top bar, `QuestsCard` on the Home, `/achievements` (in profile), `Celebration` overlay (≤ 3 s, skippable, reduced motion respected, "Animaciones reducidas" setting read from the profile).

**Out (and where it goes):**

- Spending gems (store, freezes, repair) and the gems tutorial → S29 · "Coleccionista" and "Estudioso" conditions need S32 and S30 (catalog rows seeded now, evaluated when those events exist) · monthly challenge, chests → backlog.

## Product rules

- Reward, never punish; gems have no money value and are never bought in the MVP; gems and credits never mix (KB 09 intro, §1, D-21).
- Gems table and ledger with wallet cache (KB 09 §4).
- Quests: 3 per day, chosen by level and need, renew at local midnight (KB 09 §5).
- Achievements catalog (KB 09 §6).
- Celebrations never block more than 3 s; can be reduced (KB 09 §9).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/me/gems` | session | onboarding completed | `reads` | Balance + last transactions |
| `GET /api/me/quests` | session | onboarding completed | `reads` | Today's 3 quests with progress |
| `GET /api/me/achievements` | session | onboarding completed | `reads` | Catalog with unlocked state and date |
| `GET /api/me/celebrations` | session | onboarding completed | `reads` | Pending celebrations to show (then acknowledged) |
| `POST /api/me/celebrations/:celebrationId/ack` | session | owner | `writes` | Marks it shown |

`GET /api/me/stats` (S27) adds the gem balance.

### Data

Tables above + `pending_celebrations` (data-model §7). Settings: every gem value, quests per day.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/profile/achievements` | Prefetch achievements | `AchievementsScreen` | new row |
| `/map` | Adds quests prefetch | `QuestsCard` | `/map` (updated) |

`Celebration` overlay mounted in the `(app)` and `(focus)` layouts.

## Decisions

- Celebrations are server-queued (`pending_celebrations`) so they survive app closes and never show twice.

## Tasks

1. [ ] Tables + migration + catalog seeds.
2. [ ] Rules + tests (each gem row, quest selection, quest progress, achievement conditions).
3. [ ] Reactions + backfills (initial and placement gems) + quest job (fixed clock, timezones).
4. [ ] Routes + tests.
5. [ ] Top-bar gems, quests card, achievements screen, celebration overlay.
6. [ ] Manual check incl. reduced motion; close-out.

## Acceptance criteria

- [ ] AC1 — Each gem event of KB 09 §4 writes one transaction and updates the wallet, even when processed twice · *verify:* tests.
- [ ] AC2 — Three quests are assigned at local midnight and progress with the matching events · *verify:* job + reaction tests.
- [ ] AC3 — Achievements unlock once with their gems · *verify:* tests.
- [ ] AC4 — Celebrations show once, last ≤ 3 s, can be skipped and respect reduced motion · *verify:* manual.
- [ ] AC5 — No gem amount can be created by a client request · *verify:* route review + tests.

## Docs to update

- [ ] `data-model.md` §7 · `api-access.md` · `jobs.md` · `seo-registry.md` · CHANGELOG.

## Open questions

- Quest selection "según el nivel y lo que necesita": proposal — 1 quest tied to the weakest skill, 1 to the plan, 1 random from the rest, no repeat of yesterday's. `[por confirmar]`

## Follow-ups

## Close-out
