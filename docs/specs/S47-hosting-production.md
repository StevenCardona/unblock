# S47 — Hosting and production

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M9 — Launch ([roadmap](../context/project/roadmap.md)) |
| Areas | api · web · admin · db · repo (delivery) |
| Branch | `spec/s47-hosting-production` |
| Depends on | S46 |
| Product (KB) | KB 13 §3 (logs 30 days); KB 05 (R2); KB 10 (email) |
| Read first | [`delivery/deployment.md`](../context/delivery/deployment.md), [`delivery/version-control.md`](../context/delivery/version-control.md), [`project/operations.md`](../context/project/operations.md), [`security.md`](../context/security.md) §3 |

## Goal

Unblock runs in production: a host chosen against the written requirements, production Neon branch and R2 bucket, domains and HTTPS, email DNS for Resend, push VAPID keys, a deploy workflow that builds once, runs migrations and deploys api, worker, web and admin, monitoring and alerts, and a tested database restore. The first release `v0.1.0` goes out with the user's approval.

## Scope

**In:**

- Host decision: compare candidates against `deployment.md` §5 with prices and limits checked on the day (dated), present to the user, record the decision in `decisions.md` (also resolves D-59: shared rate-limit store if more than one API instance).
- Production resources (with the user's OK for each): Neon `production` branch and roles, R2 production bucket (private, CORS for presigned PUT from the web origin), Resend domain (SPF, DKIM, DMARC), VAPID keys, Google OAuth production client, Sentry projects, PostHog project.
- Domains: web, admin, API host; HTTPS; same-origin `/api` rewrites.
- Secrets in the host's secret store per service; none in the repo.
- Deploy workflow (GitHub Actions on tag or `main`): build once → migrations with the direct URL → api + worker → web + admin → smoke check (`/health`, sign-in page, a public page); rollback by redeploying the previous build.
- Sentry in the API, the worker (moved from S02, D-68) and the web (moved from S08, D-79): init after the env, off without `SENTRY_DSN`, `beforeSend` scrubs personal data, flushed on shutdown.
- Monitoring: uptime check on `/health` and the web home, Sentry alerts, AI cost alert (daily cost over a threshold from `ai_calls`), worker job failure alert, log retention 30 days.
- Restore drill: Neon point-in-time restore to a temporary branch, verify, delete; documented in `operations.md`.
- Release `v0.1.0`: release PR `dev → main`, tag, CHANGELOG section, release notes (`writing-changelogs` skill).

**Out (and where it goes):**

- Staging environment (decided here if needed; otherwise backlog) · paid plans → backlog.

## Product rules

- Logs 30 days without personal data (KB 13 §3); private audio bucket with signed URLs (KB 13 §4); transactional email always delivered (KB 10 §1).

## Design

No product changes. Files: deploy workflow in `.github/workflows/`, host config files as the chosen host requires, `deployment.md` and `operations.md` finalised.

## Decisions

- Host and topology (to be recorded).
- Rate-limit store (D-59 follow-through).

## Tasks

1. [ ] Host comparison (dated) → user decision → `decisions.md`. Include the Neon plan: the worker polls the database all the time, so Neon cannot suspend while it runs; check whether the free plan is enough.
2. [ ] Production resources created with the user's OK; secrets stored; `production` password different from `dev`; the migration guard accepts the production host only from the deploy workflow (D-70).
3. [ ] Domains, HTTPS, rewrites, email DNS.
4. [ ] Deploy workflow + rollback rehearsal.
5. [ ] Sentry in api, worker and web; monitoring and alerts.
6. [ ] Restore drill.
7. [ ] Release `v0.1.0` (PR, tag, notes) with the user's approval.
8. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — A tag deploy runs migrations then deploys the 4 processes and the smoke check passes · *verify:* workflow run.
- [ ] AC2 — Rolling back to the previous build works · *verify:* rehearsal noted.
- [ ] AC3 — Production sign-up with email code, Google sign-in, push and an AI-graded spoken exercise work end to end · *verify:* manual on production.
- [ ] AC4 — Email passes SPF/DKIM/DMARC · *verify:* header check.
- [ ] AC5 — Alerts fire for a forced `/health` failure and a test Sentry error · *verify:* manual.
- [ ] AC6 — A database restore to a temporary branch succeeds · *verify:* drill noted in `operations.md`.

## Docs to update

- [ ] `delivery/deployment.md` · `project/operations.md` · `decisions.md` · `security.md` · `README.md` (status) · CHANGELOG (release section).

## Open questions

- Brand and domain (P-1) must exist before this spec.
- Monthly hosting budget ceiling. `[por confirmar]`

## Follow-ups

## Close-out
