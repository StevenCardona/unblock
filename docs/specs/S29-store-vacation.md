# S29 — Store, inventory, gems tutorial and vacation mode

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M5 — Motivation ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s29-store-vacation` |
| Depends on | S28, S14 |
| Product (KB) | KB 09 §3 (freeze, repair, vacation), §7–§8; KB 12 §4 (`streak_freezes_max`); KB 16 §4 #8 |
| Read first | [`backend/architecture.md`](../context/backend/architecture.md) §4 (transactions), [`frontend/feature-access.md`](../context/frontend/feature-access.md) |

## Goal

The learner spends gems in a store: avatar items they then equip in the builder, streak freezes (max 2 saved) and streak repair within 48 h. A short skippable tutorial after onboarding teaches the economy. Vacation mode pauses the streak and reminders up to 14 days per calendar year.

## Scope

**In:**

- Tables `store_items` (kind `avatar_part` · `streak_freeze` · `streak_repair`, price, avatar part ref, active), `user_inventory`; vacation columns on `streaks` (start, end, days used this year).
- Seeds: avatar store items (50–500 gems, from S06/S14 art incl. the tutorial cap or T-shirt for 50), freeze 100, repair 200.
- Use cases (one transaction each, wallet row locked): buy item (balance check, `streak_freezes_max` entitlement, owned-item check), repair streak (within 48 h of loss, once per 30 days), start vacation (from tomorrow, days left this year), end vacation.
- Avatar: store pieces join the catalog of `packages/contracts` (S14 has only free ones); the API tells which ones the learner owns and refuses the others (`avatar.part_locked`, AC3 of S14); the editor shows them with price or lock, and they can be equipped once bought.
- Streak rollover (S27) skips paused days; notifications (S33) will read the pause.
- Gems tutorial: steps of KB 09 §8 with its state on the profile (`gems_tutorial` `pending` · `done` · `skipped`), available in explore mode.
- Web: `/store`, purchase confirm sheet, inventory on `/avatar`, tutorial overlay, vacation mode in settings (simple section until S35 builds the full settings).

**Out (and where it goes):**

- Map themes, frames, seasonal items → backlog · credits/payments → backlog.

## Product rules

- Store items and prices; inventory; bought items equipped from the avatar editor (KB 09 §7).
- Freeze: 100 gems, max 2; repair: 200 gems within 48 h, once every 30 days; vacation: up to 14 days per calendar year, from the next day, no reminders (KB 09 §3).
- Tutorial steps and skip (KB 09 §8); allowed before placement (KB 04 §3.1).

## Design

### API

| Method + path | Access | Prerequisites | Entitlement | Rate | Does |
| --- | --- | --- | --- | --- | --- |
| `GET /api/store/items` | session | onboarding completed | — | `reads` | Items with price, owned state, affordability |
| `POST /api/store/purchases` | session | balance (`gems.insufficient`); not owned (`store.already_owned`) | `streak_freezes_max` (freeze) | `writes` | Buys; returns new balance and inventory |
| `POST /api/me/streak/repair` | session | lost < 48 h ago (`streak.repair_expired`); not repaired in 30 days (`streak.repair_cooldown`); balance | — | `writes` | Restores the streak |
| `GET /api/me/inventory` | session | — | — | `reads` | Owned items |
| `POST /api/me/vacation` | session | no active vacation; days left (`vacation.limit_reached`) | — | `writes` | Starts from tomorrow for N days |
| `DELETE /api/me/vacation` | session | active vacation | — | `writes` | Ends it today |
| `PUT /api/me/gems-tutorial` | session | — | — | `writes` | Sets `done` or `skipped` |

### Data

Tables above (data-model §7). Settings: prices, freeze max, repair window/cooldown, vacation days per year.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/store` | Prefetch items + gems | `StoreScreen`, `StoreItemCard`, `PurchaseSheet` | `/store` |

`GemsTutorial` overlay on the Home; inventory tab on `/avatar`; `VacationModeSection`.

## Decisions

- Purchases lock the wallet row (`SELECT … FOR UPDATE`) so two parallel purchases cannot overspend.

## Tasks

1. [ ] Tables + migration + seeds.
2. [ ] Purchase, repair, vacation use cases + rules tests (edges: 48 h, 30 days, 14 days across year change).
3. [ ] Concurrency test: two purchases with balance for one.
4. [ ] Avatar catalog unlock from inventory; rollover skips vacation days.
5. [ ] Routes + tests; store screen, purchase sheet, inventory, tutorial, vacation section.
6. [ ] `feature-access.md` row for `streak_freezes_max`; manual check; close-out.

## Acceptance criteria

- [ ] AC1 — Buying an avatar item deducts gems once and the item can be equipped · *verify:* tests + manual.
- [ ] AC2 — A third freeze is refused while two are saved · *verify:* route test.
- [ ] AC3 — Repair works only within 48 h and once per 30 days · *verify:* rule tests with a fixed clock.
- [ ] AC4 — Two parallel purchases never leave a negative balance · *verify:* concurrency test.
- [ ] AC5 — Vacation pauses the streak from the next day, up to 14 days per calendar year · *verify:* job + rule tests.
- [ ] AC6 — The tutorial runs after onboarding, can be skipped and ends with 50 gems and the placement CTA · *verify:* manual.

## Docs to update

- [ ] `data-model.md` §7 · `api-access.md` · `feature-access.md` · `seo-registry.md` · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
