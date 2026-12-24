# S46 — Security review

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M9 — Launch ([roadmap](../context/project/roadmap.md)) |
| Areas | api · web · admin · db · repo |
| Branch | `spec/s46-security-review` |
| Depends on | S45 |
| Product (KB) | KB 13; KB 02; KB 11 §1 |
| Read first | [`security.md`](../context/security.md), [`backend/api-access.md`](../context/backend/api-access.md), [`delivery/ci.md`](../context/delivery/ci.md) |

## Goal

Before real users arrive, the whole system is reviewed for security and privacy: every endpoint against its access row, the threat model of the critical surfaces, dependencies and secrets, headers and cookies, uploads, AI data flows and the privacy promises of KB 13. Findings are fixed or accepted explicitly by the user.

## Scope

**In:**

- Access audit: generated list of all routes (from `defineRoute` metadata) compared with `api-access.md`; a test that fails if a route has no row or a different access level.
- Ownership: foreign-id tests exist for every learner resource route (gap list → tests).
- Threat review (STRIDE-lite) of: auth and sessions, admin panel, uploads and media URLs, AI prompts (prompt injection through learner text → output validation), gems/XP integrity, notification unsubscribe tokens, data export links.
- Headers and cookies: helmet config, CSP on web/admin (nonces where Next.js needs them), cookie flags, CORS closed, `x-powered-by` off.
- Dependencies and secrets: `pnpm audit` clean of high/critical, Dependabot alerts, secret scanning on the repo history (gitleaks or GitHub secret scanning), env files ignored.
- Privacy: providers' data-use terms re-checked with dates (KB 13 §4), retention jobs running, logs and analytics free of personal data (sample review), legal texts reviewed by a lawyer `[por confirmar]` before launch.
- `pr-review-toolkit` and `security-guidance` plugins + the `security-review` command run on the full codebase; findings triaged.

**Out (and where it goes):**

- External penetration test → backlog (after launch, if budget allows).

## Product rules

- Privacy and sensitive data (KB 13); account security (KB 02); admin access (KB 11 §1).

## Design

No product changes; fixes as found. The access-audit test is a reusable check kept in `apps/api`.

## Decisions

## Tasks

1. [ ] Route inventory + access-audit test.
2. [ ] Ownership test gaps closed.
3. [ ] Threat review written in the close-out with mitigations.
4. [ ] Headers/CSP/cookies verified with curl and browser devtools.
5. [ ] Dependencies, secret scanning, CI security job.
6. [ ] Privacy checks with dated provider terms; lawyer review status.
7. [ ] Fixes; findings accepted by the user listed; close-out.

## Acceptance criteria

- [ ] AC1 — Every route matches its `api-access.md` row (test green) · *verify:* CI.
- [ ] AC2 — Every learner resource route has a foreign-id → 404 test · *verify:* test list.
- [ ] AC3 — No high/critical in `pnpm audit`; no secret in the repository history · *verify:* reports.
- [ ] AC4 — CSP and cookie flags as in `security.md` on web, admin and API · *verify:* curl output in close-out.
- [ ] AC5 — Threat review findings fixed or accepted by the user in writing · *verify:* close-out.
- [ ] AC6 — Providers' data-use terms checked with date · *verify:* KB 14/`security.md` updated.

## Docs to update

- [ ] `security.md` · `api-access.md` · `delivery/ci.md` · KB 14 (provider terms, dated) · CHANGELOG.

## Open questions

- Lawyer review of legal texts: who and when (blocks launch, not this spec). `[por confirmar]`

## Follow-ups

## Close-out
