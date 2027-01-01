# Specs

What to build, in order. **One spec = one branch = one PR into `dev`.** Process: [`../../AGENTS.md`](../../AGENTS.md) §5. Milestones and MVP exit criteria: [`../context/project/roadmap.md`](../context/project/roadmap.md).

Specs are **one sequence of small vertical slices** (D-57): a spec touches the API, the web, the admin or several of them, in the order the outcome needs. Some are backend only (a spike, an engine), some frontend only (a screen over an API that already exists), most are both. Each spec creates only the tables it needs.

New spec → copy [`_template.md`](./_template.md), name it `S<NN>-<slug>.md` in this folder, add its row below.

## Lifecycle

```text
Draft ──(review together, Definition of Ready)──► Ready ──(user OK, branch)──► In progress ──(close-out, evidence)──► Done ──► PR ──► dev
```

- All specs start as `Draft`. Before one starts, it is reviewed with the user, open questions are answered, and it moves to `Ready`.
- Pending items found during the work stay **in the spec** (Open questions, Follow-ups, Close-out deviations), never only in a chat.
- The order changes only with the user's OK.

## Order (MVP)

```text
M0 Foundation        S01 ─► S02 ─► S03 ─► S04 ─► S05
M1 Look and shell    S06 ─► S07 ─► S08 ─► S09
M2 First visit       S10 ─► S11 ─► S12 ─► S13 ─► S14 ─► S15      (S48 when its Google client exists)
M3 Exercises         S16 ─► S17 ─► S18 ─► S19 ─► S20 ─► S21
M4 The path          S22 ─► S23 ─► S24 ─► S25 ─► S26
M5 Motivation        S27 ─► S28 ─► S29
M6 Study             S30 ─► S31 ─► S32
M7 Retention         S33 ─► S34 ─► S35 ─► S36 ─► S37
M8 Admin             S38 ─► S39 ─► S40 ─► S41 ─► S42 ─► S43 ─► S44
M9 Launch            S45 ─► S46 ─► S47
```

Risk first: AI spikes (S04, S05) and brand + wireframes (S06, S07) are validated before the features that depend on them.

**S05 is postponed** (D-76): work goes on with S06, S08, S09 and S10–S15, and S05 is done before S16. What it waits for: [`pending.md`](../context/project/pending.md).

## Status

Areas: **api** (`apps/api`) · **db** (`packages/db`) · **contracts** (`packages/contracts`) · **web** (`apps/web`) · **admin** (`apps/admin`) · **ai** (AI Gateway) · **repo** (tooling, CI, e2e) · **design** · **docs**.

| ID | Title | Areas | Outcome (what works when done) | Status |
| --- | --- | --- | --- | --- |
| [S01](S01-repository-tooling-ci.md) | Repository, tooling and CI | repo · contracts · docs | Public GitHub repo with protected `main`/`dev`, pnpm + Turborepo + catalogs, strict TS, ESLint + Prettier, `packages/contracts` base, CI, PR template, Dependabot, CHANGELOG | Done |
| [S02](S02-api-foundation.md) | API foundation | api · contracts | Express 5 app with env validation, logs, error format, `defineRoute`, OpenAPI + Scalar, helmet, rate limits, `/health`, graceful shutdown, tests | Done |
| [S03](S03-database-settings-worker.md) | Database, settings and worker | db · api | `packages/db` on Neon `dev` with pgvector, migrations, seeds runner, PGlite tests, `app_settings` + settings service, pg-boss worker | Done |
| [S04](S04-ai-gateway-text-spike.md) | AI gateway and text spike | ai · db · api | Gateway pipeline, routes/prompts/calls tables, fake + Gemini + Groq adapters, golden-set runner; grading and generation measured | Done |
| [S05](S05-speech-spike.md) | Speech spike | ai · db · api | STT, pronunciation and TTS adapters with TTS cache; measured with real recordings; P-4 closed | Draft |
| [S06](S06-brand-visual-system.md) | Brand and visual system | design · docs | Guides (P-2), DESIGN.md tokens, logo, PWA icons, brand voice, illustration and motion direction; the name stays provisional (P-1) | Done |
| [S07](S07-ux-wireframes.md) | UX wireframes | design | Wireframes of every MVP screen with states, desktop and mobile | Done |
| [S08](S08-web-foundation.md) | Web foundation | web | Next.js app: two root layouts, i18n (`/` es, `/en`), tokens + shadcn, data layer, SEO base, welcome page, global states | Done |
| [S09](S09-pwa-shell.md) | PWA shell | web | Manifest, service worker, offline page, install prompt | Done |
| [S10](S10-accounts-api.md) | Accounts API | api · db · contracts | Better Auth: email + password with code, code at every sign-in, reset, lockout, consents, `GET /api/me` | Done |
| [S11](S11-auth-screens.md) | Sign-up and sign-in screens | web · api | Sign-up, email code, sign-in with second step, password recovery, sign-out, legal pages, session guards | Done |
| [S12](S12-entitlements.md) | Entitlements | api · db · contracts · web | Features, plans, usage counters, `EntitlementsService`, `GET /api/me/entitlements`, `FeatureGate` | Draft |
| [S13](S13-onboarding.md) | Onboarding | api · db · contracts · web | Question wizard with resume, projection to profile, age rule, initial hypothesis | Draft |
| [S14](S14-avatar-builder.md) | Avatar builder | api · db · contracts · web | Avatar parts, builder screen, `AvatarFigure` | Draft |
| [S15](S15-curriculum-explore-map.md) | Curriculum and explore map | api · db · contracts · web · repo (e2e) | Seasons, worlds, stages, guides seeded; map and world screens in explore mode; e2e flow 1 | Draft |
| [S16](S16-exercise-engine.md) | Exercise engine | api · db · contracts · ai | Templates, generation, shared pool, attempts, automatic grading, integrity events | Draft |
| [S17](S17-open-and-spoken-grading.md) | Open and spoken grading | api · db · contracts · ai | Audio upload, grading job (STT, pronunciation, evaluation), feedback, error classification, ratings | Draft |
| [S18](S18-placement-test-api.md) | Placement test API | api · db · contracts | Adaptive staircase per skill, sections, resume, integrity, results, retake | Draft |
| [S19](S19-exercise-player.md) | Exercise player | web · contracts | Focus shell, player, views for non-spoken types, feedback, timers, integrity signals | Draft |
| [S20](S20-recorder-speaking-views.md) | Recorder and speaking views | web | Mic check, recorder, upload, spoken views, "No puedo hablar ahora" | Draft |
| [S21](S21-placement-test-ui.md) | Placement test UI | web · repo (e2e) | Intro, audio check, sections, results radar, exit explore mode; e2e flow 2 | Draft |
| [S22](S22-stage-sessions-progression.md) | Stage sessions and progression | api · db · contracts | Stage sessions, completion, stars, mastery, promotion, unlocks, final challenge | Draft |
| [S23](S23-worlds-stage-flow-ui.md) | Worlds and stage flow UI | web · repo (e2e) | World screen, stage flow end to end, results, map progress, guide lines; e2e flow 3 | Draft |
| [S24](S24-daily-plan-error-bank.md) | Daily plan and error bank | api · db · contracts · web | Plan engine, nightly job, error bank states, "Plan de hoy" card | Draft |
| [S25](S25-spaced-review.md) | Spaced repetition and review | api · db · contracts · web · repo (e2e) | SRS with ts-fsrs, review sessions, review player; e2e flow 4 | Draft |
| [S26](S26-communication-profile-memories.md) | Communication profile and memories | api · db · ai | Memory extraction and embeddings, retrieval, communication profile, `tone.chat` guide lines | Draft |
| [S27](S27-xp-goal-streaks.md) | XP, daily goal and streaks | api · db · contracts · web | XP ledger, daily goal, streaks with freeze and repair rules, top-bar stats | Draft |
| [S28](S28-gems-quests-achievements.md) | Gems, quests, achievements and celebrations | api · db · contracts · web | Gems, daily quests, achievements, celebrations | Draft |
| [S29](S29-store-vacation.md) | Store, inventory, gems tutorial and vacation mode | api · db · contracts · web | Store, inventory, streak freeze/repair purchase, gems tutorial, vacation mode | Draft |
| [S30](S30-concepts.md) | Concepts | api · db · contracts · web · ai | Concept catalog, concept screen with "Tu caso" and quiz, concept links from feedback | Draft |
| [S31](S31-stage-notes-glossary.md) | Stage notes and glossary | api · db · contracts · web · ai | Stage notes job, My notes, glossary with cached audio | Draft |
| [S32](S32-saved-mistakes-study-home.md) | Saved items, my mistakes and Study home | api · db · contracts · web | Save ⭐ everywhere, Saved, My mistakes, "Para ti", practice from saved | Draft |
| [S33](S33-notifications-engine.md) | Notifications engine | api · db · contracts · ai | Preferences, subscriptions, templates, ladder and limits, nightly copy, push + email, weekly report | Draft |
| [S34](S34-push-permission-notification-settings.md) | Push permission and notification settings | web · db (seed) | Permission flow, iPhone install guide, notification settings | Draft |
| [S35](S35-profile-settings-security.md) | Profile, settings and account security | api · contracts · web | Profile screen, settings sections, password, TOTP + recovery codes, sessions | Draft |
| [S36](S36-privacy-center.md) | Privacy center | api · db · contracts · web | Consents, memories view/delete, export, account deletion, retention jobs | Draft |
| [S37](S37-app-sessions-analytics.md) | App sessions and product analytics | api · db · contracts · web | Heartbeat sessions, critical events, PostHog with masking | Draft |
| [S38](S38-admin-foundation.md) | Admin foundation | admin · api · db · repo | Admin app, sign-in with mandatory TOTP, roles, shell, audit log | Draft |
| [S39](S39-admin-users-support.md) | Admin users and support | admin · api · contracts | Users list and detail, support actions with reasons | Draft |
| [S40](S40-admin-curriculum-cms.md) | Admin curriculum CMS | admin · api · db · repo (e2e) | Edit seasons, worlds, guides, stages, can-do, scenarios, tips, error categories; publish; e2e flow 5 | Draft |
| [S41](S41-admin-templates-study-content.md) | Admin templates and study content | admin · api · db · ai | Exercise templates, concepts and glossary with AI drafts, onboarding questions, gamification catalog, notification templates, legal documents | Draft |
| [S42](S42-admin-ai-console.md) | Admin AI console | admin · api · db · ai | AI routes, prompts and versions, golden-set runs, review queue, usage | Draft |
| [S43](S43-admin-settings-plans.md) | Admin settings and plans | admin · api | `app_settings` editor, plans and features, admin roles | Draft |
| [S44](S44-admin-dashboard.md) | Admin dashboard | admin · api | Metrics of KB 11 §2.1 with the definitions of §3 | Draft |
| [S45](S45-quality-pass.md) | Quality pass | web · admin | Accessibility, responsive, copy es/en, SEO audit, performance budgets | Draft |
| [S46](S46-security-review.md) | Security review | api · web · admin · db · repo | Security checklist over everything, threat review, dependency and secret scanning | Draft |
| [S47](S47-hosting-production.md) | Hosting and production | api · web · admin · db · repo (delivery) | Host chosen, production Neon and R2, domains, email DNS, deploy workflow, monitoring, restore drill | Draft |
| [S48](S48-google-sign-in.md) | Google sign-in | web · api | Continue with Google on the three public pages, with its consent step; waits for the OAuth client, before S47 | Draft |

## Phase 2 backlog

Ideas agreed for after the MVP (D-29, D-38). Nothing here is planned until the user agrees; then it becomes a spec row above. New idea → add a row; rejected → remove it or keep one line with the reason.

| # | Idea | Area | Size | Status |
| --- | --- | --- | --- | --- |
| 1 | Level exam per skill (designed in KB 04 §6) | Assessment | M | Phase 2 |
| 2 | Chests with variable rewards | Gamification | S | Phase 2 |
| 3 | Practice on demand ("I have an interview tomorrow") | Personalisation | M | Phase 2 |
| 4 | Avatar from a photo with AI | Avatar | M | Phase 2 |
| 5 | `SHADOWING`, `CHAT_SIMULATION`, `ROLEPLAY_VOICE` exercise types | Exercises | M each | Phase 2 |
| 6 | Real-time voice conversation (`voice.realtime`) | AI | L | Phase 3 |
| 7 | Weekly leagues by XP | Social | M | Mapped (user asked to keep it for later) |
| 8 | Friends, friend quests, share achievements (LinkedIn) | Social | M | Mapped |
| 9 | Company / community ranking | Social | M | Idea |
| 10 | Monthly challenges and commitment challenges with prizes (Lingoda Sprint style) | Gamification | M | Idea |
| 11 | Smart send time and per-user best notification variant (bandit) | Retention | M | Phase 2 |
| 12 | Monthly email summary for inactive users | Retention | S | Phase 2 |
| 13 | WhatsApp reminders | Retention | S | Idea (paid channel) |
| 14 | Billing: subscriptions, credits, paid products (payment provider adapter) | Business | L | Waiting for plan definition (P-5) |
| 15 | Accounts for minors created by a parent/guardian with verifiable consent | Accounts | M | Needs legal review (P-3) |
| 16 | Other areas beyond tech (health, sales, hospitality…) | Content | L | Idea |
| 17 | C2 level | Content | M | Idea |
| 18 | Offline mode in the PWA (download today's plan) | Frontend | M | Idea |
| 19 | Native apps | Frontend | L | Not planned (PWA covers it) |
| 20 | Community correction of written answers (Busuu style) | Social | L | Idea |
| 21 | SMS as second factor | Auth | S | Not planned (cost) |
| 22 | Store: map themes, seasonal and limited items | Gamification | S | Phase 2 |
| 23 | Dark theme | Design | M | Phase 2 (D-77) |

## Sizing rule

- **One verifiable outcome** a human can check (run, call, see) in one sitting.
- Roughly **1–3 working sessions** and **one reviewable PR**.
- Do **not** mix a new technical risk (spike, new external system) with lots of feature work — risk first.
- Too big? Split by outcome, not by layer. Too small? It is a task inside a spec.

## Definition of Ready

A spec moves from `Draft` to `Ready` only when, together with the user:

- [ ] Goal, Scope In/Out and acceptance criteria are written and each criterion says how it is verified
- [ ] Every product fact it uses is in the knowledge base (no open `[por confirmar]` it depends on); Open questions empty
- [ ] Specs it depends on are `Done`
- [ ] UI specs: the S07 wireframes of its screens are approved
- [ ] Nothing in it was not asked for (golden rule)
