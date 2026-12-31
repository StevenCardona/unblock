# Security

Security is a priority from day one: the app stores personal data and voice recordings. Baseline: **OWASP Top 10**, **OWASP ASVS (level 2 as the target)** and **OWASP Top 10 for LLM Applications**, plus Colombia's Ley 1581 ([`knowledge-base/13-privacidad-y-datos.md`](knowledge-base/13-privacidad-y-datos.md)). Never weaken a protection listed here without the user's OK.

## 1. Map

| Risk | Protection |
| --- | --- |
| **Broken access control** (the #1 risk) | Authenticated by default (public routes are an explicit allow-list). Every query is filtered by the acting user's id; a foreign id → 404. Admin routes require a role and a TOTP-verified session. A test per use case: "another user's id → 404" |
| Account takeover | Better Auth: hashed passwords (scrypt), mandatory second factor for password logins (email OTP or TOTP), optional TOTP for Google accounts, recovery codes, lockout after 5 failures for 15 min, sessions revoked on password change, new-device and password-change emails |
| Credential stuffing / brute force | Rate limits (§2) on sign-in, sign-up, OTP verify, password reset; same response whether or not an email exists |
| Session theft | Cookies `HttpOnly`, `Secure`, `SameSite=Lax`; nothing sensitive in `localStorage`; Better Auth trusted origins (CSRF); session list with revoke |
| Injection | Drizzle parameters only; never string-built SQL. Input validated with Zod (`packages/contracts`) at every route: types, lengths, enums |
| XSS | React escaping; never `dangerouslySetInnerHTML` (single exception: the escaped JSON-LD component, D-55); concept bodies stored as a restricted markdown subset rendered by a safe renderer; strict CSP |
| Misconfiguration | `helmet` headers (Express) (HSTS, nosniff, frame-ancestors none, referrer-policy), no stack traces or framework versions in responses, CORS closed (same origin through Next.js rewrites) |
| Vulnerable dependencies | `pnpm audit` with no high/critical in the Definition of Done and in CI; Dependabot from S01 ([`delivery/version-control.md`](delivery/version-control.md) §8); lockfile committed |
| Untrusted uploads | Only through presigned URLs with exact content type and max size; after upload the API checks size and magic bytes (WebM/Ogg/MP4 audio, PNG/JPEG for avatar photos); random keys; private bucket; served only via short presigned GET |
| Sensitive data exposure | TLS everywhere; Neon and R2 encrypt at rest; voice in a private bucket; support needs a logged reason to play audio; personal data never in logs, Sentry or PostHog (scrubbing + masking) |
| SSRF | No user-supplied URLs are fetched. Outgoing calls only to configured providers (AI, R2, Resend, Google) |
| Logging and monitoring | Security events (logins, lockouts, 2FA changes, role changes, admin actions) logged and in `audit_log`; Sentry alerts on error spikes |
| **LLM01 Prompt injection** | User text is delimited and declared as data in every prompt; the model has no tools or write access; outputs only feed schema-validated fields |
| LLM02 Sensitive info disclosure | Minimal personal data in prompts (display name at most; never email, birth date or full name); one user's data never in another user's prompt; shared pool exercises contain no personal data |
| LLM05 Improper output handling | Every output validated with Zod; rendered as text; scores clamped 0–100 |
| LLM10 Unbounded consumption | Per-user technical AI limits, max output tokens, timeouts, max 2 retries, entitlements |
| Cheating | Integrity measures ([`knowledge-base/05-ejercicios.md`](knowledge-base/05-ejercicios.md) §4); scores and unlocks only computed server-side; timers enforced server-side with a tolerance |

## 2. Rate limits (`express-rate-limit`, maximums in `app_settings`)

| Policy | Key | Default |
| --- | --- | --- |
| `auth` (sign-in, sign-up, codes of sign-up and reset) | IP + email | 10 / 15 min |
| `ai` (generate, grade) | user | 10 / 60 s, plus the daily technical limits |
| `uploads` (presigned URLs) | user | 30 / 60 s |
| `writes` (any POST/PUT/PATCH/DELETE; also the sign-in code, protected by the lockout) | user, or IP without a session | 120 / 60 s |
| `reads` | user | 600 / 60 s |
| `admin` | admin user | 300 / 60 s |
| `default` | IP | 1,200 / 60 s, floor for every `/api` route (above `reads`, so several people behind one office IP fit) |

Body limit: 256 KB for JSON (audio never goes through the API body). Policies are applied per route by `defineRoute` ([`backend/http.md`](backend/http.md) §8); with more than one API instance they need a shared store (D-59).

## 3. Secrets

Only in environment variables / per-project env files (gitignored): `apps/api/.env` (database URLs, Better Auth secret, Google OAuth client, AI provider keys, Azure Speech key, R2 keys, Resend key, VAPID private key, Sentry DSN), `packages/db/.env` (direct database URL for migrations), `apps/web/.env.local` and `apps/admin/.env.local` (API URL and public keys only). Each `.env.example` lists its keys and fills in only non-secret local values. Never print, echo, log or commit them. A frontend never holds a server secret (D-47).

## 4. Admin panel

Separate app and subdomain; TOTP mandatory; roles ([`knowledge-base/11-panel-admin.md`](knowledge-base/11-panel-admin.md) §1); every mutation in `audit_log` with before/after; personal data masked for roles that do not need it; manual gem adjustments and audio access require a reason.

## 5. Privacy operations

Consents versioned; export and deletion jobs; practice audio deleted after 90 days; avatar photos deleted after generation; backups through Neon point-in-time restore. A deleted account's personal data is removed and its learning data anonymised.

## 6. Checklist per spec (part of the Definition of Done)

- [ ] New routes: auth required (or explicitly public), input validated, user filter, foreign id → 404 test
- [ ] No personal data in logs or AI prompts beyond the rules above
- [ ] New uploads follow §1 "Untrusted uploads"
- [ ] New AI calls go through the gateway with a schema
- [ ] `pnpm audit` clean (no high/critical)
