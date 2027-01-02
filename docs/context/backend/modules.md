# Backend — modules

The business contexts of `apps/api/src/modules/`. Each owns its tables ([`../data-model.md`](../data-model.md)), its contracts folder (`packages/contracts/src/<module>/`) and its rules. Another module writes them only through this module's use cases ([`architecture.md`](architecture.md) §1).

| Module | Owns | Route prefixes | Jobs | Built in |
| --- | --- | --- | --- | --- |
| `auth` | Better Auth instance and mount; sign-in policies (lockout, OTP at every password login); admin TOTP enforcement and accounts of the team; `user`, `session`, `account`, `verification`, `two_factor`, `sign_in_lockouts` | `/api/auth/*`, `/api/me/security`, `/api/admin/auth/*`, `/api/admin/me`, `/api/admin/admins` | — | S10, S35, S38 |
| `profile` | `GET /api/me`, profile and preferences, avatar, communication profile, memories (read/delete); `user_profiles`, `avatars`, `communication_profiles`, `user_memories` | `/api/me`, `/api/me/avatar` | `memory.extract` | S10, S14, S26, S35 |
| `entitlements` | Features, plans, plan features, usage counters, and subscriptions with billing; `EntitlementsService.check / consume / assert` (KB 12 §5) | `/api/me/entitlements`, `/api/admin/plans` | — | S12, S43 |
| `onboarding` | Questions, answers, resume, projection to `user_profiles`, initial hypothesis; `onboarding_*` | `/api/onboarding` | — | S13 |
| `curriculum` | Seasons, worlds, guides, stages, can-do statements, role scenarios, tips, error categories | `/api/map` (with progress), `/api/worlds`, `/api/admin/curriculum` | — | S15, S40 |
| `exercises` | Templates, generation (via AI), shared pool, attempts, grading pipeline, feedback, integrity events, ratings | `/api/attempts`, `/api/admin/content/templates` | `exercise.grade` | S16, S17, S41 |
| `media` | Presigned upload/download, audio validation (size + magic bytes), retention | `/api/media` | `media.retention` | S17 |
| `assessment` | Placement test (adaptive staircase), sections, results, retake; level exam in phase 2; `assessments`, `assessment_items` | `/api/placement` | — | S18 |
| `progress` | Skill levels, mastery, sublevel promotion, calibration, stage sessions, world and stage progress, stars, unlocks, map level | `/api/stages`, `/api/stage-sessions`, `/api/me/stats` | `stage.notes` (sends to study) | S22, S35 |
| `plan` | Daily plan engine, error bank, SRS (ts-fsrs), review sessions | `/api/me/plan`, `/api/review-sessions` | `plan.generate-daily` | S24, S25 |
| `gamification` | XP ledger, daily goal, gems, streaks, quests, achievements, store, inventory, gems tutorial, vacation mode | `/api/me/gamification`, `/api/store` | `streak.close-day` | S27–S29 |
| `study` | Concepts, stage notes, glossary, saved items, concept views, "Tu caso" | `/api/study`, `/api/saved-items`, `/api/admin/content/study` | `stage.notes`, `tts.warm-cache` | S30–S32, S41 |
| `notifications` | Preferences, push subscriptions, templates, ladder, copy, sending, weekly report | `/api/me/notification-preferences`, `/api/me/push-subscriptions` | `notifications.schedule`, `notifications.copy`, `notifications.send` | S33, S34 |
| `privacy` | Consents, legal documents, data export, account deletion, retention | `/api/legal-documents`, `/api/me/privacy` | `privacy.process-requests` | S10, S36 |
| `analytics` | App sessions (heartbeat), critical product events | `/api/app-sessions`, `/api/events` | — | S37 |
| `admin` | Only what crosses contexts: dashboard metrics, users overview and support actions, audit log, settings editor | `/api/admin/users`, `/api/admin/dashboard`, `/api/admin/audit-log`, `/api/admin/settings` | — | S38, S39, S43, S44 |

## Rules

- **Admin endpoints of a context live in that context** (`curriculum.admin-routes.ts` edits worlds); `admin` keeps only cross-context screens (D-34).
- The **AI Gateway** is not a module: it lives in `src/ai/`, exposes no learner routes, and its admin routes (AI routes, prompts, golden sets, usage) are in `ai/ai.admin-routes.ts` ([`../ai/gateway.md`](../ai/gateway.md)).
- A module with a non-obvious flow has a short `README.md`: `assessment`, `exercises`, `progress`, `plan`, `notifications`.
- A new module needs a row here, a contracts folder, its routers mounted in `app.ts` and its jobs in `jobs.ts` ([`workflow.md`](workflow.md)).
