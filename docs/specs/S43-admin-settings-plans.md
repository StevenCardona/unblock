# S43 — Admin settings and plans

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M8 — Admin ([roadmap](../context/project/roadmap.md)) |
| Areas | admin · api |
| Branch | `spec/s43-admin-settings-plans` |
| Depends on | S38, S12, S03 |
| Product (KB) | KB 11 §2.5–§2.6; KB 12 §3–§4 |
| Read first | [`backend/data.md`](../context/backend/data.md) (settings service), [`backend/api-access.md`](../context/backend/api-access.md) (entitlements), [`frontend/feature-access.md`](../context/frontend/feature-access.md) |

## Goal

Super admins tune the product without a deploy: every `app_settings` value grouped by area (progression, XP and gems, streaks, notifications, integrity, placement cooldown, AI limits) with type validation and audit, and the features/plans catalog with limits — in the MVP a single `free` plan with everything included.

## Scope

**In:**

- API: list settings by group with type, current value, default, description, last change; update a value (validated against the setting's schema; audited; cache invalidated); features and plans read; update plan limits per feature (audited).
- Settings registry: each setting key has a Zod schema and group in `apps/api` (already introduced in S03) — this spec adds group, label and description for the panel.
- Admin web: `/settings` (grouped forms with inline validation, "valor por defecto" reset), `/plans` (features × plans matrix with limits).

**Out (and where it goes):**

- Paid plans, credits and payments → backlog.

## Product rules

- Settings groups and audit (KB 11 §2.6); plans and features with a single `free` plan in the MVP (KB 11 §2.5, KB 12).

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `GET /api/admin/settings` | admin `super_admin` | `admin` | Settings grouped |
| `PATCH /api/admin/settings/:key` | admin `super_admin` | `admin` | Validates, saves, audits, invalidates cache |
| `GET /api/admin/plans` | admin `super_admin` | `admin` | Plans with feature limits |
| `PATCH /api/admin/plans/:planKey/features/:featureKey` | admin `super_admin` | `admin` | Updates a limit (audited) |

### Web (admin)

`/settings`, `/plans` (role `super_admin`).

## Decisions

## Tasks

1. [ ] Settings metadata (group, label, description) for every existing key.
2. [ ] Use cases + routes + audit + cache invalidation + tests (invalid value refused).
3. [ ] Plans/features use cases + routes + tests.
4. [ ] Admin screens.
5. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — Every setting appears in its group and can be changed with validation · *verify:* manual + test.
- [ ] AC2 — A changed setting is used by the API within the cache window without restart · *verify:* test.
- [ ] AC3 — Changes are audited with before/after · *verify:* test.
- [ ] AC4 — Changing a plan limit changes the entitlement check result · *verify:* test.

## Docs to update

- [ ] `backend/data.md` · `api-access.md` · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
