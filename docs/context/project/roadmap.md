# Project — roadmap

Milestones of the MVP and the specs inside each. The spec list and statuses live in [`../../specs/README.md`](../../specs/README.md); this file groups them into releases and says when the MVP is done.

---

## 1. Milestones

| Milestone | Specs | Outcome a person can check | Release |
| --- | --- | --- | --- |
| **M0 — Foundation** | S01–S05 | Repo with CI; API, database and worker running locally; AI providers measured for text and speech (P-4 closed) | `v0.1.0` |
| **M1 — Look and shell** | S06–S09 | Brand and visual system decided (P-2; the name stays provisional, P-1); wireframes of every MVP screen; web shell with public welcome page (SEO base) and installable PWA | `v0.2.0` |
| **M2 — First visit** | S10–S15, S48 | A person signs up (Google or email), confirms, does onboarding, builds an avatar and explores the map with locks | `v0.3.0` |
| **M3 — Exercises and placement** | S16–S21 | All 10 MVP exercise types play and get graded (text, audio, pronunciation); the placement test sets a level per skill | `v0.4.0` |
| **M4 — The path** | S22–S26 | Stages unlock and complete with stars and mastery; daily plan, error bank, spaced review; communication profile and memories | `v0.5.0` |
| **M5 — Motivation** | S27–S29 | XP, daily goal, streaks, gems, quests, achievements, celebrations, store, vacation mode | `v0.6.0` |
| **M6 — Study** | S30–S32 | Study section complete: concepts with "Tu caso", notes, glossary with audio, saved, mistakes | `v0.7.0` |
| **M7 — Retention and account** | S33–S37 | Reminders by push and email with the ladder; settings, security, privacy center; analytics | `v0.8.0` |
| **M8 — Admin** | S38–S44 | Team manages users, content, AI, settings and plans, and reads the dashboard | `v0.9.0` |
| **M9 — Launch** | S45–S47 | Quality, security and SEO pass; production hosting, domains, monitoring; first real users | `v1.0.0` |

Order is risk first: AI spikes (M0) and brand + wireframes (M1) are validated before the features that depend on them. The order changes only with the user's OK.

S05 is postponed until before S16 (D-76), so M0 stays open while M1 and M2 go on: [`pending.md`](pending.md).

## 2. MVP exit criteria (from KB, D-29)

The MVP is done when, in production:

- [ ] A new learner signs up, onboards, takes the placement test and gets a personal path (KB 01–04).
- [ ] The learner does the daily plan: stages with all 10 MVP exercise types, graded with feedback, and spaced reviews (KB 05–07).
- [ ] Progress is visible and motivating: sublevels, stars, XP, streaks, gems, quests (KB 04, KB 09).
- [ ] The learner gets reminders by push/email following the ladder and limits (KB 10).
- [ ] The Study section works (KB 08); privacy rights work: export, delete, memories, consents (KB 13).
- [ ] The team runs the product from the admin (KB 11) and sees costs, quality and retention metrics.
- [ ] Security review passed (S46); restore drill done (S47); public pages pass the SEO and performance budgets (S45).

## 3. After the MVP

Phase 2 items live in the backlog of [`../../specs/README.md`](../../specs/README.md#phase-2-backlog). The first candidates by value: level exam, practice on demand, billing (when P-5 is decided), public SEO pages (glossary/concepts), smart send time.

## 4. What the user provides, and when

Accounts, keys and decisions only the user can give, by the spec that first needs them. A spec does not start while its rows are open. Updated 2026-12-31.

| Needed by | Item | Status |
| --- | --- | --- |
| **S01** | Repository visibility and branch protection: public on GitHub Free, protected, PRs and CI (D-62) | Done |
| **S01** | GitHub CLI installed and signed in (`gh` 2.108.0, scope `repo`, checked 2026-12-25) | Done |
| **S01** | Accept the project plugins (`/plugin`) and sign in to the MCP servers (`/mcp`) once | Check |
| **S01** | Review S01 together and move it to `Ready` | Open |
| S03 | Neon project with a `dev` branch (created 2026-12-25); the user writes the connection strings in the env files of `packages/db` and `apps/api` | Done |
| S04 | Gemini and Groq API keys in the env file of `apps/api` | Done |
| S05 | Azure Speech resource (region chosen with the user) and an R2 dev bucket | Postponed (D-76) |
| S06 close | The 10 guides (P-2) and the illustration approach (D-77) | Done |
| S47 | Name availability or a new name (P-1); budget for domain and trademark | Open |
| S07 close | Placement full screen and Study sub-routes as drawn (D-63); S07 `Done` | Done |
| S08 | S06 `Done` (S07 is done); first UI spec | Done |
| S48 | Google OAuth client for localhost | Postponed by the user, see [`pending.md`](pending.md) |

S08 waits for S06, not for S05.
