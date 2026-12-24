# S32 — Saved items, my mistakes and Study home

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M6 — Study ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s32-saved-mistakes-study-home` |
| Depends on | S25, S30, S31 |
| Product (KB) | KB 08 §1, §4, §6–§8; KB 07 §4 (saved → SRS) |
| Read first | [`frontend/architecture.md`](../context/frontend/architecture.md) §4 (cross-module components), [`backend/modules.md`](../context/backend/modules.md) |

## Goal

The learner saves ⭐ words, phrases, exercises, answers and concepts from anywhere, with an optional note; saved things become review cards and can be practised again as new variants. "Mis errores" shows the error bank with trend and state and lets the learner practise a category. The Study home "Para ti" recommends what to study today, and free review lets the learner choose what to review.

## Scope

**In:**

- Table `saved_items` (kind `word` · `phrase` · `exercise` · `attempt` · `concept`, reference, note ≤ 300, created at).
- Use cases: save / unsave / edit note; list saved (filters: kind, world, date, with note); saving a word, phrase, attempt or exercise adds an SRS card (S25); "Practicar otra vez" (new variant of the same type, objective and level via S16); practice a wrong answer (exercise focused on its errors); "Practicar esto" for an error category (session of 4 exercises, gives XP); free review (by world, error category or saved only) reusing S25 sessions; "Para ti" (concepts for active errors and weakest skills, due reviews, latest notes).
- Events: `item.saved` (quest "Guarda 3 frases", achievement "Coleccionista"); `error_category.mastered` celebration (S28).
- `SaveButton` (public component of module `saved`) used by player feedback, key phrases, notes, glossary, concepts and word selection in exercise texts.
- Web: `/study` = "Para ti", `/study/saved`, `/study/mistakes`, `/study/review` (today's count + free review); review count badge on the Study tab.

**Out (and where it goes):**

- Weekly report of mistakes → S33.

## Product rules

- What can be saved and from where; note ≤ 300; saved becomes practice; "Practicar otra vez" never repeats the same exercise; filters (KB 08 §4).
- Mis errores contents and actions; celebration at `mastered` (KB 08 §6).
- Review: today's due cards with a counter on the Study tab; free review options; counts for the streak (KB 08 §7).
- "Para ti" personalisation (KB 08 §1).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `POST /api/me/saved` | session | referenced item visible to the learner | `writes` | Saves (idempotent per kind + reference) |
| `PATCH /api/me/saved/:savedId` | session | owner | `writes` | Edits the note |
| `DELETE /api/me/saved/:savedId` | session | owner | `writes` | Unsaves (card stays unless never reviewed) |
| `GET /api/me/saved` | session | — | `reads` | Paged list with filters |
| `POST /api/me/saved/:savedId/practice` | session | exercise or attempt kind; placement confirmed | `ai` | Creates a practice session with a new variant / focused exercise |
| `GET /api/me/mistakes` | session | placement confirmed | `reads` | Error categories with counts, trend, state, last example |
| `POST /api/me/mistakes/:categoryKey/practice` | session | category in the learner's bank | `ai` | Practice session of 4 exercises |
| `POST /api/review-sessions` (S25, extended) | session | — | `writes` | Adds `scope`: `due` · `world` · `error_category` · `saved` |
| `GET /api/me/study-home` | session | onboarding completed | `reads` | "Para ti" blocks |

### Data

`saved_items` (data-model §6); practice sessions use `learning_sessions` with kind `practice` (§5). Settings: practice session size 4, note max 300.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/study` | Prefetch study home | `StudyHomeScreen` | `/study` |
| `/study/saved` | Prefetch first page | `SavedScreen` | new row |
| `/study/mistakes` | Prefetch mistakes | `MistakesScreen` | new row |
| `/study/review` | Prefetch review summary | `ReviewHomeScreen` | new row |
| `/practice/[sessionId]` (focus) | Prefetch session | `PracticeSessionScreen`, `ExercisePlayer` | new row |

## Decisions

- Practice sessions (saved and mistakes) are `learning_sessions` of kind `practice`: they give XP and feed the error bank but never move the map.

## Tasks

1. [ ] Tables + migration.
2. [ ] Save use cases + SRS card creation + events; tests.
3. [ ] Practice variants (saved, wrong answer, error category) + tests with the fake AI.
4. [ ] Free review scopes in S25; study home use case.
5. [ ] `SaveButton` integrations; screens; Study tab badge.
6. [ ] SEO rows; manual check; close-out.

## Acceptance criteria

- [ ] AC1 — Saving from each place listed in KB 08 §4 works, with a note, and unsave works · *verify:* manual checklist.
- [ ] AC2 — A saved phrase becomes a review card · *verify:* test.
- [ ] AC3 — "Practicar otra vez" creates a different exercise of the same type, objective and level · *verify:* test.
- [ ] AC4 — Mis errores shows trend and state and "Practicar esto" runs 4 exercises that give XP · *verify:* manual + test.
- [ ] AC5 — "Para ti" shows concepts tied to active errors, due reviews and latest notes · *verify:* manual.
- [ ] AC6 — Study tab badge shows the due count · *verify:* manual.

## Docs to update

- [ ] `data-model.md` §5–§6 · `api-access.md` · `seo-registry.md` · `frontend/architecture.md` (`saved` module) · CHANGELOG.

## Open questions

- Do practice sessions from mistakes/saved count for mastery? KB 04 §4 lists stages, review and final challenge only. Proposal: no. `[por confirmar]`

## Follow-ups

## Close-out
