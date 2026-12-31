# Project — how Unblock is managed

The non-code side: how work is planned, decided, tracked and taken to launch. Code is the easy part; this folder keeps the project on course.

| File | Owns |
| --- | --- |
| This file | Roles, the work cycle, cadence, risks |
| [`roadmap.md`](roadmap.md) | Milestones, which specs belong to each, MVP exit criteria |
| [`pending.md`](pending.md) | Work on hold: what it waits for, what it blocks, how to resume it |
| [`saas-readiness.md`](saas-readiness.md) | Everything a real SaaS needs (billing, legal, support, monitoring…), its status and the spec that covers it |
| [`operations.md`](operations.md) | Runbooks: incidents, backups, provider outages, cost spikes, secret rotation |
| [`diagrams.md`](diagrams.md) | System diagrams (Mermaid): context, containers, request flow, grading, spec cycle |

## 1. Roles

| Role | Who | Decides |
| --- | --- | --- |
| Product owner | The user | Product facts (KB), priorities, spec order, approvals to push/merge/release, anything with cost or legal impact |
| Builder | Developers and AI agents | How, inside the rules of `docs/context/`; proposes, never decides product facts |
| Reviewer | The user (and agents with review skills / plugins) | Whether a spec meets its acceptance criteria |

## 2. The work cycle

```text
Idea ─► KB (product truth, Spanish) ─► spec Draft ─► review together ─► Ready ─► In progress ─► Done (close-out) ─► PR ─► dev ─► milestone release ─► main
```

- **One spec at a time**, small (1–3 sessions), mixing api, web and admin as the outcome needs (D-57).
- A spec moves `Draft → Ready` only with the Definition of Ready ([`../../specs/README.md`](../../specs/README.md)); the user approves the move.
- Extra ideas found during work go to the spec's **Follow-ups** or the **phase 2 backlog**, never into the current spec.
- Every spec ends with a **close-out**: evidence per acceptance criterion, deviations, docs touched, changelog line.

## 3. Cadence (suggested)

| When | What |
| --- | --- |
| Start of a spec | Read context (AGENTS.md §3), short plan, user OK |
| End of a spec | Close-out, PR, user review, merge |
| End of a milestone | Release PR `dev → main`, tag, changelog section, quick retro: what slowed us, which rule or doc to fix |
| Monthly | Review AI costs and free-tier limits (dated), dependency health, the risk table below |

## 4. Risks

| # | Risk | Impact | Mitigation | Owner spec |
| --- | --- | --- | --- | --- |
| R-1 | AI grading quality not good enough (esp. speaking) | Core value fails | Spikes first (S04, S05), golden sets, thresholds, provider swap without deploy | S04, S05 |
| R-2 | Free tiers shrink or disappear | Cost or blocked features | Capabilities + adapters, dated checks, cost dashboard, budget alerts | S04, S44 |
| R-3 | Safari/iPhone audio and push differences | Broken speaking or reminders on iPhone | Format detection, transcoding decision in S05, iPhone install guide, real-device tests | S05, S20, S34 |
| R-4 | Scope creep in a large product | Never launching | Golden rule, small specs, phase 2 backlog, MVP exit criteria | All |
| R-5 | Brand name not available (domain, trademark) | Rework of assets | Accepted on 2026-12-31: the UI is built with a provisional name, decided before buying a domain or publishing (D-77) | S47 |
| R-6 | Personal data or voice leak | Legal and trust damage | Security baseline, least data to AI, private bucket, reviews S46 | S46 |
| R-7 | Content volume (worlds, stages, concepts) | Empty product | AI drafts + admin approval, seeds per world, content plan in S15/S40 | S15, S40, S41 |
| R-8 | Learner retention | No habit formed | Daily plan, streaks, notifications ladder, metrics in the dashboard | S24, S27, S33, S44 |

New risks are added here with the user; closed risks keep one line with how they closed.
