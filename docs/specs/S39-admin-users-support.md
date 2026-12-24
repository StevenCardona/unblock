# S39 — Admin users and support

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M8 — Admin ([roadmap](../context/project/roadmap.md)) |
| Areas | admin · api · contracts |
| Branch | `spec/s39-admin-users-support` |
| Depends on | S38, S36 |
| Product (KB) | KB 11 §1 (support role), §2.2; KB 02 §5 (2FA reset); KB 13 §4–§5 |
| Read first | [`frontend/admin.md`](../context/frontend/admin.md), [`security.md`](../context/security.md) (masking, audio access) |

## Goal

Support finds a learner and sees everything needed to help them — profile, onboarding answers, levels and history, progress, plans, attempts with feedback, error bank, saved items, streak and gems, sessions, notifications, integrity alerts, consents and memories — with sensitive data masked, audio only with a written reason, and the support actions of the KB, each audited.

## Scope

**In:**

- API (admin `support`, `super_admin`): user search (email, name, id) with filters (level, role, country, sign-up date, activity), user detail sections (paged sub-resources), attempt audio URL with a mandatory reason (audited, short-lived), actions: reset 2FA (after email identity check — recorded as a reason), close sessions, block/unblock, adjust gems with reason (S28 ledger, reason `admin_adjustment`), export data (S36 job, sent to the learner's email), delete account (S36 flow, immediate start of the grace period).
- Masking rules: email partly masked in lists; birth date shown as age; free texts visible only in the attempt detail (needed for support); `content_editor` and `analyst` get 403.
- Admin web: `/users` (data table with server paging, filters in the URL), `/users/[userId]` with tabs per section, action dialogs with reason fields and confirmation.

**Out (and where it goes):**

- "Ver como el usuario (solo lectura)" — `[por confirmar en S39]` in KB 11 §2.2; proposal: out of the MVP (backlog) because it needs impersonation safeguards.

## Product rules

- Support role capabilities, masking, audio with reason (KB 11 §1).
- User sheet contents and actions (KB 11 §2.2).
- 2FA reset after identity verification by email, audited (KB 02 §5).
- Voice accessed only with short signed URLs by the learner or support with a recorded reason (KB 13 §4).

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `GET /api/admin/users` | admin `support`, `super_admin` | `admin` | Search + filters, masked list |
| `GET /api/admin/users/:userId` | same | `admin` | Summary (profile, levels, streak, gems, status) |
| `GET /api/admin/users/:userId/:section` | same | `admin` | Paged section: `attempts`, `plans`, `errors`, `saved`, `sessions`, `notifications`, `integrity`, `consents`, `memories`, `level-history`, `progress` |
| `POST /api/admin/attempts/:attemptId/audio-access` | same | `admin` | Reason required → presigned URL (audited) |
| `POST /api/admin/users/:userId/actions/:action` | same | `admin` | `reset-2fa`, `close-sessions`, `block`, `unblock`, `adjust-gems`, `export`, `delete` with reason (audited) |

### Web (admin)

| Route | Screen | Roles |
| --- | --- | --- |
| `/users` | `UsersScreen` (data table) | `support`, `super_admin` |
| `/users/[userId]` | `UserDetailScreen` + tabs + action dialogs | `support`, `super_admin` |

## Decisions

- One action endpoint per user with a closed enum of actions keeps the surface small; each action is its own use case.

## Tasks

1. [ ] Search and detail use cases with masking + tests (role matrix, foreign id 404, masking per role).
2. [ ] Audio access with reason + audit.
3. [ ] Actions as use cases (reuse S10/S28/S36 use cases) + audit + tests.
4. [ ] Admin screens with data tables and dialogs.
5. [ ] Close-out (security checklist §6).

## Acceptance criteria

- [ ] AC1 — Support finds a learner by email, name or id and sees every section of KB 11 §2.2 · *verify:* manual.
- [ ] AC2 — Audio cannot be played without a reason; the reason is in the audit log · *verify:* test + manual.
- [ ] AC3 — Each action works, asks for a reason when the KB says, and writes an audit entry · *verify:* tests.
- [ ] AC4 — `content_editor` and `analyst` get 403 on every users route · *verify:* role-matrix test.
- [ ] AC5 — Gem adjustments appear in the learner's ledger with reason `admin_adjustment` · *verify:* test.

## Docs to update

- [ ] `api-access.md` · `security.md` (masking table) · CHANGELOG.

## Open questions

- "Ver como el usuario": confirm it stays out of the MVP.

## Follow-ups

## Close-out
