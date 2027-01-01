# S13 — Onboarding

| Field | Value |
| --- | --- |
| Status | Done |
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
- Seeds: questions 1–14 of KB 03 §3 with options (es/en), stack chips by role, slider descriptions (KB 03 §4). Questions 15 (avatar) and 16 (notifications permission) are added by S14 and S34, with their own type.
- API module `onboarding`: get the questionnaire with the learner's answers and the next question; save the answers of a step (idempotent `PUT`); complete.
- Projection rules to `user_profiles` (display name, birth date, country, timezone, role, seniority, stack, goals, contexts, struggles, speaking feeling, self level, target date and reason, daily minutes, reminder time).
- Age rule: birth date under 18 → friendly message, account `blocked`, `deletion_requested_at` set (deletion executed by S36's job after 7 days).
- Initial hypothesis per skill from the sliders (KB 03 §4 mapping) stored for S18. The writing sample is kept but does not move it.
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
| `GET /api/onboarding` | session | — | `reads` | Steps with their questions and options (in the UI language), saved answers, suggestions, first step without an answer, timezone |
| `PUT /api/onboarding/steps/:step` | session | not completed (`409 onboarding.completed`) | `writes` | Validates every question of the step against its config, stores the raw answers, projects them to the profile and returns the same body as the `GET`; birth date < 18 → `403 onboarding.underage` and blocks the account |
| `POST /api/onboarding/complete` | session | every step answered or skipped (`409 onboarding.incomplete`) | `writes` | Sets `onboarding_completed_at`, saves the hypothesis |

### Data

`onboarding_questions`, `onboarding_options`, `onboarding_answers` (data-model §2); `user_profiles` projected columns. Seeds cite KB 03.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/onboarding` | Metadata (`noindex`), prefetch `GET /api/onboarding` | `OnboardingScreen`; `ChoiceCards`, `ChoiceChips`, `LevelScale`, `OpenAnswer`, `PastDateAnswer`, `DateTimeAnswer`, `OnboardingProgress` | `/onboarding` |

## Decisions

- Question validation config lives in `onboarding_questions.config` and is enforced by the API; the web mirrors it for UX only, with the same function of `packages/contracts`.
- Approved by the user on 2027-01-01: the writing sample does not move the initial level; the countries are the 20 with Spanish as an official language, Puerto Rico and "Otro"; the reasons of the important date are interview, evaluation and trip; the last screen does not mention gems or the placement test until they exist (S28, S21); a minor's account is blocked here and deleted by S36; the stack options per role.
- One screen is a `step` and may hold several questions (sliders, date and reason, minutes and time), which are saved together (D-87).

## Tasks

1. [x] Tables + migration + seeds (es/en texts from KB 03; stack chips per role).
2. [x] Projection rules (pure, tested) and the age rule.
3. [x] Use cases: get questionnaire, save answer, complete; route tests (401, 400 per type, 409 completed, underage).
4. [x] Web wizard + answer components + resume + back + progress; guards in product layouts.
5. [x] Messages es/en; SEO and feature-access rows.
6. [x] Component tests per question type; manual run end to end (es and en, 360 px and desktop).
7. [x] Close-out.

## Acceptance criteria

- [x] AC1 — After sign-up the learner lands on `/onboarding` and cannot reach `/map` until done · *verify:* manual.
- [x] AC2 — Closing at question 6 and coming back resumes at question 6 with previous answers kept · *verify:* manual + test.
- [x] AC3 — Each question type validates as KB 03 says (API refuses invalid answers with `request.invalid`) · *verify:* route tests.
- [x] AC4 — Answers are stored raw and projected to `user_profiles` · *verify:* DB query after a run.
- [x] AC5 — Birth date under 18 shows the friendly message and blocks the account · *verify:* test + manual.
- [x] AC6 — Completing stores the hypothesis (A1.2…C1.1 per skill from the sliders) and sends the learner to `/map` · *verify:* test + manual.
- [x] AC7 — Wizard matches S07 wireframes at 360 px and desktop, keyboard usable, es and en · *verify:* screenshots.

## Docs to update

- [x] `data-model.md` §2 · `api-access.md` · `feature-access.md` · `seo-registry.md` · CHANGELOG.

## Open questions

None. The writing sample does not move the Writing hypothesis in the MVP: the placement test decides (user, 2027-01-01).

## Follow-ups

- S14 and S34 add their question, its type and its component (KB 03 §3, 15 and 16).
- S36 deletes the accounts of minors seven days after `deletion_requested_at`; until then they are only blocked. It must exist before real users.
- S21 and S28: the last screen announces the placement test and the initial gems.

## Close-out

Closed on 2027-01-01. Migration `0004` and the seeds are applied to the Neon `dev` branch.

| AC | Evidence (2027-01-01) |
| --- | --- |
| AC1 | Chrome with the real API: the sign-up ends on `/onboarding`, `/map` sends back to it while pending, and `/onboarding` sends to `/map` once done |
| AC2 | Chrome: another tab opened at question 6 of 14 with the previous answers kept; `onboarding.routes.test.ts` |
| AC3 | `onboarding.routes.test.ts` (8 refused answers, one per rule), `find-answer-problems.test.ts`, `find-date-problems.test.ts` |
| AC4 | Query on Neon `dev` after both runs: 19 answers and every column of the profile filled |
| AC5 | Route test at the limit day, and Chrome: friendly message, account `blocked`, `deletion_requested_at` set, "Salir" ends the session |
| AC6 | Neon `dev`: sliders 3, 1, 5, 2 stored as sublevels 8, 2, 13, 5 (B1.2, A1.2, C1.1, A2.2); the button opens `/map` |
| AC7 | Screenshots of the 14 steps in Spanish at 1440 px and in English at 360 px, without overflow or targets under 44 px; name sent with Enter and a card chosen with the arrows |

No email, name, birth date or free text in the API logs of the run.

**Deviations from the wireframe:** no XP next to the minutes, because the numbers are not defined; the feeling question uses the normal cards; the important date has "Saltar", like the other optional questions, instead of "No tengo una fecha"; the reminder time starts empty, because the KB has no default. A minor who comes back sees the blocked-account screen, not the friendly message.

**Known in development:** Next.js logs "Could not validate `instant`" when `/map` sends to `/onboarding`. The redirect works; the message is about the check, not the page.

**Simplicity check:** no new package. The wizard keeps its answers in local state, without react-hook-form, because its questions come from the API.
