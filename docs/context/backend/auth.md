# Backend — auth and sessions

How Better Auth runs inside Express and how routes get the acting user. Product rules: [`../knowledge-base/02-cuenta-y-acceso.md`](../knowledge-base/02-cuenta-y-acceso.md). Admin rules: KB 11 §1. Security: [`../security.md`](../security.md).

---

## 1. Setup

- `modules/auth/auth.ts` creates the Better Auth instance: Drizzle adapter (tables in `packages/db/src/schema/auth/`), `secret`, `baseURL`, `trustedOrigins` (web and admin origins), and the plugins:

| Plugin | Use (KB 02) |
| --- | --- |
| Google social provider | Main sign-in channel; no extra code unless the user enabled TOTP (D-06) |
| Email + password | With email verification code at sign-up |
| `emailOTP` | Mandatory code at **every** password sign-in (D-05) |
| `twoFactor` | Optional TOTP + recovery codes for learners; **mandatory** for admins |
| `admin` | Roles (`super_admin`, `content_editor`, `support`, `analyst`), ban/unban, sessions of a user |

- Mounted in `app.ts` with `app.all('/api/auth/*splat', toNodeHandler(auth))` **before** `express.json()` ([`http.md`](http.md) §2).
- Database hooks set our own rules: require the "I am 18 or older" declaration and the legal consents at sign-up (KB 02 §2, recorded with the legal document versions), and create the empty `user_profiles` row. The birth date is asked in onboarding; under 18 → account blocked and deleted after 7 days (KB 02 §7, S13).
- Emails (verification, OTP, reset, new device, password changed) go through `EmailSender` ([`integrations.md`](integrations.md) §2); in development the console transport prints codes in the API log.

## 2. Sessions

- `HttpOnly`, `Secure` (production), `SameSite=Lax` cookies set by Better Auth. The frontends call the API on their own origin through Next.js rewrites, so cookies are first-party and there is no CORS.
- `shared/http/resolve-actor.ts` calls `auth.api.getSession({ headers: fromNodeHeaders(req.headers) })` once per request that needs it and returns `Actor = { userId, role, sessionId, isTwoFactorVerified }` or nothing.
- Blocked accounts or accounts pending deletion → `403 account.blocked`.
- Session list and revoke (settings → security) use Better Auth endpoints; password change revokes other sessions (KB 02).

## 3. Lockout and abuse

- 5 failed sign-ins → 15 min lockout per account (KB 02), stored by Better Auth / our hook; the `auth` rate policy limits by IP + email.
- Same response whether or not an email exists (sign-up, reset).
- All numbers in `app_settings`.

## 4. Admin access

- Admin users are created by a `super_admin` (no public sign-up in the admin); Google is off for admin accounts.
- `access.admin(roles)` requires: role in the list **and** a session that completed TOTP. A session without TOTP gets `403 auth.two_factor_required`, and the admin app sends the user to TOTP setup/verify.
- Every admin mutation writes `audit_log` (actor, action, entity, before, after, reason) in the same transaction.

## 5. Contracts

- Better Auth endpoints are not in `packages/contracts` (they are the library's); the web uses the Better Auth React client for them.
- Our endpoints (`GET /api/me`, `/api/me/security/*`) are normal contracts with `defineRoute`.

## 6. Tests

- Route tests need a signed-in session: `testing/create-test-session.ts` signs up a test user through `auth.api` against the PGlite database (email verification and OTP bypassed by the test email sender, which captures codes) and returns the cookie header for supertest.
- Each auth policy (lockout, OTP required, consents required, admin without TOTP) has a test.
- How the email-OTP plugin behaves on PGlite is verified in S10; if a gap appears, the helper inserts a session row directly and the spec records it.
