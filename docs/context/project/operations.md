# Project — operations runbooks

What to do when something goes wrong in production. Drafted now so the system is built to support them; completed with real hosts, dashboards and contacts in S47.

---

## 1. Severity

| Level | Example | Response |
| --- | --- | --- |
| SEV-1 | Nobody can sign in; data leak; grading down for everyone | Immediately; user informed; post-incident note |
| SEV-2 | One feature down (push, one AI capability) | Same day |
| SEV-3 | Minor bug, single user | Normal spec / `fix/` flow |

## 2. Runbooks

| Situation | Signals | Steps |
| --- | --- | --- |
| **API down** | `/health` failing, Sentry spike | Check host status and logs → roll back to the previous build ([`../delivery/deployment.md`](../delivery/deployment.md) §6) → check Neon status → write a note |
| **AI provider outage or quota exhausted** | `ai_calls` errors/fallbacks rise; `ai.unavailable` | Fallback route works automatically → if both fail, switch the route in the admin to another provider (golden set already run for it) → learners see "No pudimos calificar…" and progress is untouched |
| **AI cost spike** | Daily cost above budget; provider alert | Find the capability and users in the AI dashboard → lower technical limits in settings → check for abuse (rate limits) → review prompts' max tokens |
| **Database problem / bad migration** | Errors after deploy | Roll back the app (migrations are backward compatible) → if data is damaged, Neon point-in-time restore to a branch, verify, then promote — only with the user's OK |
| **Secret leaked** | Key in a commit, log or screenshot | Rotate the key at the provider immediately → update the host secret store → redeploy → check usage logs for abuse → note in `decisions.md` if the process changes |
| **Push or email not delivered** | Notification metrics drop | Check provider dashboards (Resend, push errors 404/410) → DNS records (SPF/DKIM/DMARC) → VAPID keys unchanged |
| **Account takeover report** | Support request | Support role: revoke sessions, reset 2FA (audited) → check `audit_log` and sign-in events → inform the learner |
| **Data request (export/delete) stuck** | Request older than the grace period | Check `privacy.process-requests` job failures → rerun → inform the learner within legal terms (KB 13) |

## 3. Backups

Neon point-in-time restore (window depends on the plan, checked in S47). A **restore drill** before launch: restore to a branch, run the API against it, verify sign-in and today's plan, record the time it took. R2 audio is not backed up beyond the provider's durability (practice audio is temporary by design); exports are regenerated on demand.

## 4. Post-incident note

Short: what happened, impact (who, how long), root cause, what fixed it, what changes (a spec, a rule, an alert). Kept in `docs/incidents/YYYY-MM-DD-<slug>.md` once production exists.
