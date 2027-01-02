# Backend — auth and sessions

How Better Auth runs inside Express and how routes get the acting user. Product rules: [`../knowledge-base/02-cuenta-y-acceso.md`](../knowledge-base/02-cuenta-y-acceso.md). Admin rules: KB 11 §1. Security: [`../security.md`](../security.md).

---

## 1. Setup

Better Auth 1.7.32, checked on 2026-12-31 against its docs and its source.

| File of `modules/auth/` | Does |
| --- | --- |
| `auth-options.ts` | What both instances share: Drizzle adapter (tables in `packages/db/src/schema/auth/`), session length, hooks, technical options, codes by email |
| `auth.ts` | The instance of the web, for learners |
| `admin-auth.ts` | The instance of the panel, for the team (§4) |
| `auth-hooks.ts` | Our rules around its endpoints: consents, lockout, 60 seconds between codes, answers that do not reveal accounts |
| `auth.service.ts` | The door for the rest of the API: `handle` and `handleAdmin` answer the endpoints, `readActor` and `readAdminActor` read a session |
| `auth.routes.ts` · `auth.admin-routes.ts` | The list of endpoints that the web and the panel can reach, each with its rate policy |

| Plugin | Use (KB 02) |
| --- | --- |
| Email + password | Email confirmed by code before the first session |
| `emailOTP` | Codes of sign-up and password reset |
| `twoFactor` | Code by email at **every** password sign-in (D-05, D-81), with the 30-day trusted device; every learner is created with it on. In the panel, the authenticator app and recovery codes (§4); for learners they arrive with S35 |
| `admin` | Role and ban columns. None of its endpoints is reachable: the accounts of the team change through our use cases, which write the audit log |
| `haveIBeenPwned` | Refuses leaked passwords. It sends 5 characters of the SHA-1 hash, never the password. When that service does not answer, sign-up and reset fail |
| Google social provider | From S48 |

- **Only the endpoints of `auth.routes.ts` exist**; the rest answer 404. Before adding one, check that it does not skip the code or the consents (`/sign-in/email-otp` and `/two-factor/disable` would).
- They are mounted after `express.json()`: Better Auth accepts a parsed body, so the size limit and the per-email rate limit apply (D-81).
- **Sign-up** needs the consents, the language and the timezone (`signUpDetailsSchema` in `packages/contracts`). Without every consent, or with an old version of a legal text → `400 CONSENTS_REQUIRED`. Better Auth saves the user in its own transaction; the profile and the consents are written right after, and if that fails the user is deleted.
- Someone who never confirmed the email and signs up again starts from zero.
- The numbers that Better Auth takes at creation come from `app_settings`; `AuthService` creates it again when one changes.
- The birth date is asked in onboarding; under 18 → account blocked and deleted after 7 days (KB 02 §7, S13).
- Emails go through `EmailSender` ([`integrations.md`](integrations.md) §2), after the response.

## 2. Sessions

- `HttpOnly`, `Secure` (production), `SameSite=Lax` cookies set by Better Auth. The frontends call the API on their own origin through Next.js rewrites, so cookies are first-party and there is no CORS. A request with cookies from an origin other than `WEB_ORIGIN` or `ADMIN_ORIGIN` gets 403.
- `shared/http/resolve-actor.ts` asks `AuthService.readActor` who is calling and returns `Actor = { userId, role, sessionId }`, or answers 401.
- A session lasts 30 days without use. Reading it renews it once a day, also the cookie.
- Blocked accounts or accounts pending deletion → `403 account.blocked`.
- Session list and revoke (settings → security) use Better Auth endpoints (S35).

## 3. Lockout and abuse

- 5 wrong passwords or codes in a row → 15 minutes locked for that email (KB 02 §3), with an email to its owner. It covers sign-in, sign-up confirmation and reset. A failure stops counting after 15 minutes or a complete sign-in.
- `sign_in_lockouts` keeps a keyed hash of the email and also counts emails without an account, so the lockout does not reveal which exist (D-82).
- The `auth` rate policy limits by IP + email. The two steps that carry no email (`/two-factor/*`) use `writes`.
- Same answer whether or not an email exists (sign-up, resend, reset). When someone signs up with an email that has an account, only its owner finds out, by email. Asking for a code again within 60 seconds also answers the same and sends nothing.

## 4. Admin access

- Admin users are created by a `super_admin` (no public sign-up in the admin); Google is off for admin accounts.
- **Two Better Auth instances** over the same tables (D-91). The panel has its own cookie (`unblock-admin.*`) and its own address, `/api/admin/auth/*`, so entering the web and the panel in the same browser does not mix the sessions. A learner who writes their password in the panel gets the answer of a wrong password.
- **Sign-in:** email + password, then the authenticator app at every sign-in; no device is remembered. Each recovery code works once.
- **First time:** the invitation email leads to `/forgot-password` of the panel, where the person creates the password with a code. The first sign-in asks for the app. Once it is set up, `/two-factor/enable` answers `TWO_FACTOR_ALREADY_ENABLED`: an older session cannot replace it.
- The session stores `two_factor_verified`, which only a code of the app or a recovery code turns on.
- An email has one account: a learner cannot also be part of the team with the same email.
- Deactivating someone closes their sessions at once. The last active super admin keeps role and access.
- The first super admin: `pnpm --filter @unblock/api admin:create-first <email> <name>`, which refuses when there is one.
- `access.admin(roles)` requires: role in the list **and** a session that completed TOTP. A session without TOTP gets `403 auth.two_factor_required`, and the panel sends the person to the sign-in, where the app is set up.
- Every admin mutation writes `audit_log` (actor, action, entity, before, after, reason) in the same transaction, through `RecordAuditEntryUseCase` of the `admin` module.

## 5. Contracts

- Better Auth endpoints are not in `packages/contracts` (they are the library's); the web uses the Better Auth React client for them. Our additions to the sign-up are: `auth/sign-up.ts`.
- Better Auth answers errors as `{ code, message }` with codes in capitals (`INVALID_OTP`, `ACCOUNT_TEMPORARILY_LOCKED`), not with our problem shape; our rate limits and unknown routes do use it.
- Our endpoints (`GET /api/me`, `/api/me/security/*`) are normal contracts with `defineRoute`.

## 6. Tests

- `testing/create-test-session.ts` signs a person up through the real endpoints against PGlite, reads the code from the fake email sender and returns a browser (supertest agent) with a session.
- Each auth policy has a test in `auth.routes.test.ts`. Better Auth reads the real clock, so tests that move time fake `Date` and pass a clock that follows it.
