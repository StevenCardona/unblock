# S38 — Admin foundation

| Field | Value |
| --- | --- |
| Status | In progress |
| Milestone | M8 — Admin ([roadmap](../context/project/roadmap.md)) |
| Areas | admin · api · db · repo |
| Branch | `spec/s38-admin-foundation` |
| Depends on | S10, S08 (frontend patterns) |
| Product (KB) | KB 11 §1; KB 02 §8 |
| Read first | [`frontend/admin.md`](../context/frontend/admin.md), [`backend/api-access.md`](../context/backend/api-access.md) (admin levels), [`backend/auth.md`](../context/backend/auth.md), [`tooling.md`](../context/tooling.md) |

## Goal

The internal panel exists as its own Next.js app: team members sign in with email, password and mandatory TOTP, see a shell whose sidebar shows only what their role allows, and every admin write is recorded in the audit log. Super admins create admin accounts; there is no public sign-up.

## Scope

**In:**

- `apps/admin` scaffold following `frontend/architecture.md` with the `admin.md` differences: Spanish only, `noindex` everywhere, `robots.ts` disallow all, port 3003, `serverApi`/`httpClient`, shadcn, Tailwind tokens from S06, ESLint boundaries, Vitest.
- Admin skills copied from the web into `apps/admin/.claude/skills/` (`vercel-react-best-practices`, `shadcn`, `accessibility`, `vitest`); `tooling.md` updated.
- Auth: Better Auth `admin` plugin roles (`super_admin`, `content_editor`, `support`, `analyst`); admin sign-in (email + password, TOTP required — set-up on first sign-in), no Google, no remembered device. The panel has its own Better Auth instance and cookie, so entering one app never closes the session of the other.
- API: `access.admin(roles)` wired; table `audit_log` (actor, action, entity, entity id, before, after, reason, request id, time); `RecordAuditEntryUseCase` called inside the transaction of each admin use case.
- Admin accounts: list, create (sends set-password email), change role, deactivate — `super_admin` only; first super admin created by a one-off script with the user's OK.
- Shell: `(auth)` sign-in/TOTP; `(panel)` with sidebar filtered by role, header with the admin's name and role, empty home; audit log viewer (`/audit`, `super_admin`).
- CI: admin app in lint/typecheck/test/build.

**Out (and where it goes):**

- Every admin module → S39–S44 · admin hosting/subdomain and Sentry (D-68) → S47 · moving an account to another authenticator app when phone and recovery codes are lost → follow-up.

## Product rules

- Email + password + mandatory TOTP; no Google; accounts created by a super admin; no public sign-up; every change audited with before/after (KB 11 §1, KB 02 §8).
- Roles and what each can do (KB 11 §1).

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `GET /api/admin/me` | admin (any role) | `admin` | Admin profile and role |
| `GET /api/admin/admins` | admin `super_admin` | `admin` | Admin accounts |
| `POST /api/admin/admins` | admin `super_admin` | `admin` | Creates an admin and sends the set-password email (audited) |
| `PATCH /api/admin/admins/:adminId` | admin `super_admin` | `admin` | Role or active state (audited; cannot demote the last super admin) |
| `GET /api/admin/audit-log` | admin `super_admin` | `admin` | Paged, filtered audit entries |

### Data

`audit_log` (data-model §11). Admin role on the auth `user` table (Better Auth `admin` plugin).

### Web (admin)

| Route | Screen | Roles |
| --- | --- | --- |
| `/sign-in`, `/two-factor` | `SignInScreen`, `TwoFactorScreen` | — |
| `/` | `PanelHomeScreen` | all |
| `/admins` | `AdminsScreen` | `super_admin` |
| `/audit` | `AuditLogScreen` | `super_admin` |

## Decisions

- Admin routes are mounted under `/api/admin/*` in the same API; each module owns its admin routes (`*.admin-routes.ts`), per `backend/modules.md`. Accounts of the team belong to `auth`, the audit log to `admin`.
- Learners and team members are different accounts: an email that already has one is refused (`admin.email_taken`).
- The session stores whether it was opened with the authenticator app (`session.two_factor_verified`); `access.admin` accepts no other.
- `audit_log` stores `request_id` and not the `ip` that data-model §11 had: the spec asks for the first, and the request logs of the API already tie it to the rest.

## Tasks

1. [ ] Install admin skills (user's OK); scaffold `apps/admin`; CI.
2. [ ] Admin auth (roles, TOTP required, no Google) + tests (learner session refused on admin routes, role matrix).
3. [ ] `audit_log` + `RecordAuditEntryUseCase` + tests (before/after recorded in the same transaction).
4. [ ] Admins management + last-super-admin guard; bootstrap script.
5. [ ] Shell with role-filtered sidebar; audit viewer.
6. [ ] Close-out (security checklist §6 for admin routes).

## Acceptance criteria

- [ ] AC1 — An admin cannot use the panel without TOTP set up and verified · *verify:* manual + test.
- [ ] AC2 — A learner session is refused on every `/api/admin/*` route: 401, because its cookie is not the one of the panel, and 403 if someone renames it · *verify:* route test.
- [ ] AC3 — Each role sees only its sidebar entries and gets 403 on other routes · *verify:* role-matrix test.
- [ ] AC4 — Creating or changing an admin writes an audit entry with before/after · *verify:* test.
- [ ] AC5 — The last super admin cannot be demoted or deactivated · *verify:* test.
- [ ] AC6 — Admin pages are `noindex` and `robots.txt` disallows all · *verify:* curl.

## Docs to update

- [ ] `data-model.md` §11 · `api-access.md` · `frontend/admin.md` · `tooling.md` · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
