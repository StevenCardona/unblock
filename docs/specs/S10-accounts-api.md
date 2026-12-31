# S10 — Accounts API

| Field | Value |
| --- | --- |
| Status | Done |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts |
| Branch | `spec/s10-accounts-api` |
| Depends on | S03 |
| Product (KB) | KB 02 §1–§4, §6–§7; KB 13 §2 (consents at sign-up) |
| Read first | [`backend/auth.md`](../context/backend/auth.md), [`backend/api-access.md`](../context/backend/api-access.md), [`backend/integrations.md`](../context/backend/integrations.md) §2, [`security.md`](../context/security.md) |

## Goal

A person can create an account with email + password, confirm the email with a 6-digit code, sign in with the mandatory email code at every password login, reset a forgotten password and get locked out after repeated failures. Consents are recorded with document versions. `GET /api/me` tells the frontends who is signed in and where they are in the journey. `access.session()` works for every later route.

## Scope

**In:**

- Better Auth with Drizzle adapter and plugins: email + password, `emailOTP`, `twoFactor` (code by email at every sign-in; learner TOTP screens in S35), `admin` (roles column, used from S38), `haveIBeenPwned`.
- Auth tables (generated, owned in `packages/db/src/schema/auth/`), `user_profiles` (journey columns needed now), `consents`, `legal_documents` (seeded with placeholder versions).
- Mount before `express.json()`; `resolve-actor.ts`; `access.session()` real; blocked accounts → `account.blocked`.
- `EmailSender` with `console` and `resend` transports; email templates (es/en): verification code, sign-in code, reset code, password changed, lockout notice.
- "Recordar este dispositivo por 30 días" option.
- `GET /api/me`, `GET /api/legal-documents/:kind/current`.
- Test session helper for route tests.

**Out (and where it goes):**

- Google sign-in, its account linking and its consents → S11 (D-83) · screens → S11 · TOTP setup, recovery codes, sessions list, password creation for Google-only accounts → S35 · admin sign-in → S38 · account deletion → S36 · under-18 check (birth date in onboarding) → S13.

## Product rules

- Password ≥ 10 characters; leaked passwords are refused (KB 02 §2.2).
- Codes: 6 digits, expire in 10 min, max 5 attempts, resend after 60 s (KB 02 §2.2, §3).
- Lockout: 5 failures → 15 min for that email, with a notice email to the owner (KB 02 §3).
- Reset: same response whether or not the email exists; closes all sessions; "Tu contraseña cambió" email (KB 02 §4).
- Session cookie `HttpOnly`, `Secure`, `SameSite=Lax`; 30 days renewed by use (KB 02 §6).
- Consents at sign-up: terms, data policy, 18+ declaration — versioned, with IP and user agent (KB 13 §2).
- All numbers in `app_settings`.

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `/api/auth/*` | public (Better Auth) | `auth` | Sign-up, sign-in, codes, reset, sign-out |
| `GET /api/me` | session | `reads` | `{ user: { id, email, name, role }, profile: { displayName, uiLanguage, onboardingCompleted, placementCompleted, accountStatus } }` |
| `GET /api/legal-documents/:kind/current` | public | `reads` | Current terms or privacy text (es/en) and version |

Consents arrive with the sign-up.

### Data

Auth tables (§1 of data-model), `sign_in_lockouts`, `user_profiles` (user_id, display_name, ui_language, timezone, onboarding_completed_at, placement_completed_at, account_status, deletion_requested_at), `consents`, `legal_documents`. Settings: code length/expiry/attempts/resend, lockout count/minutes, session days, remember-device days.

## Decisions

- Google moves to S11; legal texts are drafts (D-83).
- The code at sign-in is the OTP of `twoFactor`, and only the listed endpoints are reachable (D-81).
- The lockout is ours, by hash of the email (D-82).
- Leaked-password check: the `haveIBeenPwned` plugin of Better Auth.

## Tasks

1. [x] Read the current Better Auth docs (Express integration, email OTP, two-factor, admin, account linking, rate limits) via context7 and the `better-auth-*` skills; note version and date.
2. [x] Generate auth schema (UUID v7 ids as in S04); add profile, consents, legal documents tables; migration; seeds (legal placeholders, settings).
3. [x] `modules/auth/auth.ts` with plugins and hooks (profile row, consents, OTP at every password sign-in, lockout + notice).
4. [x] Env keys `WEB_ORIGIN` and `ADMIN_ORIGIN` (trusted origins, moved from S02); mount + `resolve-actor` + real `access.session()`; blocked account handling; route rate limits counted per user (`rate-limit-policies.ts` counts per IP until then).
5. [x] Email sender + templates es/en; console transport prints codes locally.
6. [x] Profile module: `GET /api/me`; privacy module: legal documents route.
7. [x] Test session helper; tests for every policy (codes, lockout, reset response, consents, blocked).
8. [x] Manual check of the whole journey through a script. The Google OAuth client moved to S11.
9. [x] Fill `api-access.md` rows; close-out.

## Acceptance criteria

- [x] AC1 — Email sign-up sends a 6-digit code (console in dev); the right code verifies, wrong codes lock after 5 tries · *verify:* tests + manual.
- [x] AC2 — Password sign-in always requires the email code, except on a remembered device · *verify:* tests.
- [x] AC3 — 5 failed attempts → 15 min lockout and a notice email · *verify:* test.
- [x] AC4 — Reset returns the same response for existing and unknown emails; after reset all sessions are closed and the notice is sent · *verify:* tests.
- AC5 — Google account linking: moved to S11, AC2 (D-83).
- [x] AC6 — Consents stored with type, version, IP, user agent; sign-up without them fails · *verify:* tests + DB query.
- [x] AC7 — `GET /api/me` → 401 without session, 200 with session; blocked → 403 `account.blocked` · *verify:* route tests.
- [x] AC8 — Cookies are HttpOnly, SameSite=Lax (Secure in production) · *verify:* response headers.
- [x] AC9 — No email or code appears in logs except the dev console transport output · *verify:* log review.

## Docs to update

- [x] `data-model.md` §1–§2, §11 · `backend/api-access.md` · `backend/auth.md` (findings) · `backend/modules.md` · KB 02 (password check result) · CHANGELOG.

## Open questions

None. The Google OAuth client and the final legal texts are in [`pending.md`](../context/project/pending.md).

## Follow-ups

- S11: signing up with an email that already has an account answers "code sent" and sends nothing. An email that says "you already have an account" would help; proposed to the user.
- A job that deletes expired rows of `verification` and old rows of `sign_in_lockouts`.
- S47: a real delivery through Resend; only the console transport was run.

## Close-out

Closed on 2026-12-31. Tests run against PGlite; the manual check, against the built API and the Neon `dev` branch.

| AC | Evidence (2026-12-31) |
| --- | --- |
| AC1 | `auth.routes.test.ts`; manual: the code printed in the console confirmed the email and opened the session |
| AC2 | `auth.routes.test.ts`; manual: `twoFactorRedirect` at sign-in, and a session without a code only on the remembered device |
| AC3 | `auth.routes.test.ts` (passwords, codes, both together, unknown email); manual: the notice was sent at the fifth wrong password |
| AC4 | `auth.routes.test.ts`; manual: same answer for both emails, and the old session got 401 after the reset |
| AC6 | `auth.routes.test.ts` reads the stored rows: type, version, IP and browser; three ways of missing a consent are refused |
| AC7 | `profile.routes.test.ts`: 401, 200, and 403 for blocked and for pending deletion |
| AC8 | Test and response headers: `HttpOnly; SameSite=Lax; Max-Age=2592000`. `Secure` depends on `NODE_ENV=production` and was not seen in a real response; S47 checks it |
| AC9 | JSON log of the manual run: no line has an email or a code |

**Deviations:**

- Better Auth is mounted after `express.json()`, not before (D-81).
- `BETTER_AUTH_URL` is not needed: the base address is `WEB_ORIGIN`.
- `Actor` has no `isTwoFactorVerified` yet, and `access.admin` answers 403 to everyone: S38 adds both.
- The answers of Better Auth keep the library's error format, not our problem shape.

**Simplicity check:** two packages added, both in the planned list (`better-auth`, `resend`). An override removes Kysely from Drizzle's optional peers, so the API and `packages/db` share one copy.
