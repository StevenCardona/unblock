# S13 — Onboarding

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s13-onboarding` |
| Depends on | S11 |
| Product (KB) | KB 03 §1–§4, §6; KB 02 §7 (age); KB 16 §4 #7 |
| Read first | [`backend/architecture.md`](../context/backend/architecture.md), [`frontend/routing-and-rendering.md`](../context/frontend/routing-and-rendering.md), [`frontend/data-and-state.md`](../context/frontend/data-and-state.md) §4 |

## Goal

Right after sign-up, the learner answers the onboarding wizard — one question per screen, with progress and "Atrás" — and can close and resume at the same question. Answers are stored raw and projected to the profile; the age rule blocks minors; the initial hypothesis per skill is saved for the placement test. When done, the learner reaches the Home.

## Scope

**In:**

- Tables `onboarding_questions`, `onboarding_options`, `onboarding_answers`; `user_profiles` columns for every projected answer.
- Seeds: the 16 questions of KB 03 §3 with options (es/en), stack chips by role (`depends_on`), slider descriptions (KB 03 §4). Questions 15 (avatar) and 16 (notifications permission) are seeded as `draft` and activated by S14 and S34.
- API module `onboarding`: get the questionnaire with the learner's answers and the next question; save an answer (idempotent `PUT`); complete.
- Projection rules to `user_profiles` (display name, birth date, country, timezone, role, seniority, stack, goals, contexts, struggles, speaking feeling, self level, target date and reason, daily minutes, reminder time).
- Age rule: birth date under 18 → friendly message, account `blocked`, `deletion_requested_at` set (deletion executed by S36's job after 7 days).
- Initial hypothesis per skill from the sliders (KB 03 §4 mapping) stored for S18.
- Web: `/onboarding` wizard with one component per question type (`single`, `multi`, `open`, `slider`, `date`, `time`), progress bar, back, resume; guard: onboarding pending → `/onboarding`, done → `/map`.

**Out (and where it goes):**

- Avatar step → S14 · notifications permission step → S34 · initial gems → S28 · gems tutorial → S29 · editing ✏️ answers later from the profile → S35 · first writing errors from `about_me` → S24 (error bank) and S26 (communication profile).

## Product rules

- Once, right after sign-up; cannot use the app without it; resumes at the question where it stopped (KB 03 §1).
- ~3 min target; one question per screen, progress bar, back (KB 03 §1).
- Questions, options and order live in the database (editable in the admin, S41) (KB 03 §1).
- Validations per type (KB 03 §2) and per question (KB 03 §3): display name 2–30, stack max 8, goals max 3, struggles max 3, about me 20–600 optional.
- Display name precharged from Google; country precharged from the timezone (KB 03 §3).
- Slider → initial sublevel: 1 → A1.2, 2 → A2.2, 3 → B1.2, 4 → B2.2, 5 → C1.1 (KB 03 §4).
- Under 18 → "Por ahora la app es solo para mayores de 18", account blocked, data deleted after 7 days (KB 02 §7).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/onboarding` | session | — | `reads` | Active questions with options (in the UI language), saved answers, next question key, progress |
| `PUT /api/onboarding/answers/:questionKey` | session | not completed (`onboarding.completed`) | `writes` | Validates against the question config, stores raw answer, projects to profile; birth date < 18 → `onboarding.underage` and blocks the account |
| `POST /api/onboarding/complete` | session | all required answered (`onboarding.incomplete`) | `writes` | Sets `onboarding_completed_at`, saves the hypothesis |

### Data

`onboarding_questions`, `onboarding_options`, `onboarding_answers` (data-model §2); `user_profiles` projected columns. Seeds cite KB 03.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/onboarding` | Metadata (`noindex`), prefetch `GET /api/onboarding` | `OnboardingScreen`, `SingleChoiceCards`, `MultiChoiceChips`, `OpenAnswerField`, `SkillSelfLevelSliders`, `DateAnswer`, `TimeAnswer`, `OnboardingProgress` | `/onboarding` |

## Decisions

- Question validation config lives in `onboarding_questions.config` and is enforced by the API; the web mirrors it for UX only.

## Tasks

1. [ ] Tables + migration + seeds (es/en texts from KB 03; stack chips per role).
2. [ ] Projection rules (pure, tested) and the age rule.
3. [ ] Use cases: get questionnaire, save answer, complete; route tests (401, 400 per type, 409 completed, underage).
4. [ ] Web wizard + answer components + resume + back + progress; guards in product layouts.
5. [ ] Messages es/en; SEO and feature-access rows.
6. [ ] Component tests per question type; manual run end to end (es and en, 360 px and desktop).
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — After sign-up the learner lands on `/onboarding` and cannot reach `/map` until done · *verify:* manual.
- [ ] AC2 — Closing at question 6 and coming back resumes at question 6 with previous answers kept · *verify:* manual + test.
- [ ] AC3 — Each question type validates as KB 03 says (API refuses invalid answers with `request.invalid`) · *verify:* route tests.
- [ ] AC4 — Answers are stored raw and projected to `user_profiles` · *verify:* DB query after a run.
- [ ] AC5 — Birth date under 18 shows the friendly message and blocks the account · *verify:* test + manual.
- [ ] AC6 — Completing stores the hypothesis (A1.2…C1.1 per skill from the sliders) and sends the learner to `/map` · *verify:* test + manual.
- [ ] AC7 — Wizard matches S07 wireframes at 360 px and desktop, keyboard usable, es and en · *verify:* screenshots.

## Docs to update

- [ ] `data-model.md` §2 · `api-access.md` · `feature-access.md` · `seo-registry.md` · CHANGELOG.

## Open questions

- KB 03 §6 says the hypothesis is "ajustado con la muestra de escritura si la hay" but gives no rule: how much may the writing sample move the Writing hypothesis? `[por confirmar]` (proposal: none in the MVP — the placement test decides).

## Follow-ups

## Close-out
