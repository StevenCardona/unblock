# S10 — Accounts API

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts |
| Branch | `spec/s10-accounts-api` |
| Depends on | S03 |
| Product (KB) | KB 02 §1–§4, §6–§7; KB 13 §2 (consents at sign-up) |
| Read first | [`backend/auth.md`](../context/backend/auth.md), [`backend/api-access.md`](../context/backend/api-access.md), [`backend/integrations.md`](../context/backend/integrations.md) §2, [`security.md`](../context/security.md) |

## Goal

A person can create an account with Google or with email + password, confirm the email with a 6-digit code, sign in with the mandatory email code at every password login, reset a forgotten password and get locked out after repeated failures. Consents are recorded with document versions. `GET /api/me` tells the frontends who is signed in and where they are in the journey. `access.session()` works for every later route.

## Scope

**In:**

- Better Auth with Drizzle adapter and plugins: Google, email + password, `emailOTP`, `twoFactor` (enabled for later use; learner TOTP screens in S35), `admin` (roles column, used from S38).
- Auth tables (generated, owned in `packages/db/src/schema/auth/`), `user_profiles` (journey columns needed now), `consents`, `legal_documents` (seeded with placeholder versions).
- Mount before `express.json()`; `resolve-actor.ts`; `access.session()` real; blocked accounts → `account.blocked`.
- `EmailSender` with `console` and `resend` transports; email templates (es/en): verification code, sign-in code, reset code, password changed, lockout notice.
- Account linking Google ↔ email with the same verified address.
- "Recordar este dispositivo por 30 días" option.
- `GET /api/me`, `GET /api/legal-documents/:kind/current`.
- Test session helper for route tests.

**Out (and where it goes):**

- Screens → S11 · TOTP setup, recovery codes, sessions list, password creation for Google-only accounts → S35 · admin sign-in → S38 · account deletion → S36 · under-18 check (birth date in onboarding) → S13.

## Product rules

- Google first; no extra code for Google unless TOTP is on (KB 02 §1, D-06).
- Password ≥ 10 characters; leaked-password rejection if the library supports it `[por confirmar en S10]` (KB 02 §2.2).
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
| `/api/auth/*` | public (Better Auth) | `auth` | Sign-up, sign-in, OTP, Google, reset, sign-out |
| `GET /api/me` | session | `reads` | `{ user: { id, email, name, role }, profile: { displayName, uiLanguage, onboardingCompleted, placementCompleted, accountStatus } }` |
| `GET /api/legal-documents/:kind/current` | public | `reads` | Current terms or privacy text (es/en) and version |

Consents arrive with the sign-up (email) or right after Google returns (a `POST /api/me/consents` step if Better Auth cannot carry them — decided in task 1).

### Data

Auth tables (§1 of data-model), `user_profiles` (user_id, display_name, ui_language, timezone, onboarding_completed_at, placement_completed_at, account_status, deletion_requested_at), `consents`, `legal_documents`. Settings: code length/expiry/attempts/resend, lockout count/minutes, session days, remember-device days.

## Decisions

- How consents are captured for Google sign-ups (in the callback flow vs a mandatory consent step before onboarding).
- Leaked-password check: Better Auth plugin if available, else follow-up.

## Tasks

1. [ ] Read the current Better Auth docs (Express integration, email OTP, two-factor, admin, account linking, rate limits) via context7 and the `better-auth-*` skills; note version and date.
2. [ ] Choose how UUID v7 ids are generated in the app (moved from S03); generate auth schema; add profile, consents, legal documents tables; migration; seeds (legal placeholders, settings).
3. [ ] `modules/auth/auth.ts` with plugins and hooks (profile row, consents, OTP at every password sign-in, lockout + notice).
4. [ ] Env keys `WEB_ORIGIN` and `ADMIN_ORIGIN` (trusted origins, moved from S02); mount + `resolve-actor` + real `access.session()`; blocked account handling; route rate limits counted per user (`rate-limit-policies.ts` counts per IP until then).
5. [ ] Email sender + templates es/en; console transport prints codes locally.
6. [ ] Profile module: `GET /api/me`; privacy module: legal documents route.
7. [ ] Test session helper; tests for every policy (codes, lockout, reset response, linking, consents, blocked).
8. [ ] Google OAuth client for localhost (the user creates it); manual sign-in check through a minimal script or Scalar.
9. [ ] Fill `api-access.md` rows; close-out.

## Acceptance criteria

- [ ] AC1 — Email sign-up sends a 6-digit code (console in dev); the right code verifies, wrong codes lock after 5 tries · *verify:* tests + manual.
- [ ] AC2 — Password sign-in always requires the email code; Google sign-in does not (TOTP off) · *verify:* tests.
- [ ] AC3 — 5 failed attempts → 15 min lockout and a notice email · *verify:* test.
- [ ] AC4 — Reset returns the same response for existing and unknown emails; after reset all sessions are closed and the notice is sent · *verify:* tests.
- [ ] AC5 — Google sign-in with an email already registered links to the same user · *verify:* manual with a test Google account.
- [ ] AC6 — Consents stored with type, version, IP, user agent; sign-up without them fails · *verify:* tests + DB query.
- [ ] AC7 — `GET /api/me` → 401 without session, 200 with session; blocked → 403 `account.blocked` · *verify:* route tests.
- [ ] AC8 — Cookies are HttpOnly, SameSite=Lax (Secure in production) · *verify:* response headers.
- [ ] AC9 — No email or code appears in logs except the dev console transport output · *verify:* log review.

## Docs to update

- [ ] `data-model.md` §1–§2, §11 · `backend/api-access.md` · `backend/auth.md` (findings) · `backend/modules.md` · KB 02 (password check result) · CHANGELOG.

## Open questions

- Google OAuth client (the user creates it in Google Cloud for localhost).
- Legal texts: placeholders now; final texts by the user/lawyer before launch (KB 13).

## Follow-ups

## Close-out
