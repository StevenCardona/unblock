# S30 — Concepts

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M6 — Study ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web · ai |
| Branch | `spec/s30-concepts` |
| Depends on | S24, S26, S27 |
| Product (KB) | KB 08 §1–§2, §8; KB 09 §2 (quiz XP); D-15 |
| Read first | [`frontend/routing-and-rendering.md`](../context/frontend/routing-and-rendering.md), [`ai/prompts.md`](../context/ai/prompts.md), [`frontend/seo.md`](../context/frontend/seo.md) |

## Goal

The Study tab opens with its first sub-section: a library of short theory cards (concepts) by level and world, ordered by the learner's weaknesses. Each card has a simple explanation, work examples, typical Spanish-speaker mistakes, a 3-question quiz that gives XP, and a "Tu caso" block built from the learner's own errors. Feedback and world pages link to the related concepts.

## Scope

**In:**

- Tables `concepts` (slug, level, skills, status `draft` · `published`, content es/en, linked world keys, can-do ids and error category keys as arrays) and `concept_views` (per learner and concept: last viewed, best quiz score, quiz passed at).
- Initial catalog: a script drafts concepts per can-do and error category for A1–B1 with `content.draft`; the user reviews and approves them before seeding as `published` (the admin editor arrives in S41).
- Rules: personalised order (active error categories, weakest skills, goal worlds); quiz scoring; quiz XP 10 the first time per concept per local day.
- Use cases: list concepts (filters: level, world, skill; personalised order), get concept (+ "Tu caso" when the learner has errors of a linked category), submit quiz, record view (for quests).
- "Tu caso": generated with `tone.chat` from the learner's latest attempt errors of that category, cached per learner and concept until a new error arrives.
- Events: `concept.viewed`, `concept.quiz_passed` (quests "Estudia 1 concepto", achievement "Estudioso").
- Links: feedback panel "📖 Ver concepto" (S19), world page "concepts of this world" (S15 placeholder).
- Web: Study layout with sub-section navigation, `/study` (temporary landing = concepts until S32 builds "Para ti"), `/study/concepts`, `/study/concepts/[slug]`.

**Out (and where it goes):**

- "Para ti" home → S32 · admin concept editor → S41 · guide recommendation before a difficult stage → open question · public, indexable concept pages → phase 2 backlog candidate (SEO registry).

## Product rules

- Concept card contents; explanation ≤ ~200 words in the UI language; 3–5 work examples; typical mistakes; quiz of 3 (KB 08 §2).
- Catalog drafted by AI and approved by an editor before publishing; never per learner (KB 08 §2, D-15).
- Personalisation and "Tu caso" only when the learner has errors of that category (KB 08 §2).
- Reading gives no XP; quizzes do (KB 08 §8, KB 09 §2).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/concepts` | session | onboarding completed | `reads` | Published concepts with filters and personalised order |
| `GET /api/concepts/:slug` | session | onboarding completed | `reads` | Concept (UI language) + "Tu caso" if applicable; records a view |
| `POST /api/concepts/:slug/quiz` | session | onboarding completed | `writes` | Scores the quiz, grants XP per rule |

### Data

Tables above (data-model §6). Settings: quiz XP, concepts per page.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/study/concepts` | Metadata, prefetch list (first page) | `ConceptsScreen`, `ConceptCard`, filters with nuqs | new row |
| `/study/concepts/[slug]` | Metadata with concept title, params validation, prefetch concept | `ConceptScreen`, `ConceptQuiz`, `YourCaseBlock` | `/study/concepts/[slug]` |

## Decisions

- Study sub-section routes: `/study/concepts`, `/study/notes`, `/study/glossary`, `/study/saved`, `/study/mistakes`, `/study/review` (confirm against the S07 wireframes; update `routing-and-rendering.md`).

## Tasks

1. [ ] Tables + migration.
2. [ ] Capability `content.draft` (moved from S04) unless S15 already added it; draft script + user review of the A1–B1 catalog; seed published concepts.
3. [ ] Rules + tests (order, quiz XP once per day).
4. [ ] Use cases + routes + tests; "Tu caso" generation and cache.
5. [ ] Study layout + concepts screens + quiz; links from feedback and world page.
6. [ ] SEO rows, routing doc; manual check; close-out.

## Acceptance criteria

- [ ] AC1 — Only published concepts are listed, ordered by the learner's active error categories first · *verify:* tests.
- [ ] AC2 — "Tu caso" appears only for learners with errors of a linked category and quotes their own text · *verify:* test + manual.
- [ ] AC3 — The quiz gives 10 XP the first time per concept per day, never more · *verify:* tests.
- [ ] AC4 — Feedback "📖 Ver concepto" opens the related concept · *verify:* manual.
- [ ] AC5 — The user approved the initial catalog · *verify:* close-out.

## Docs to update

- [ ] `data-model.md` §6 · `api-access.md` · `routing-and-rendering.md` · `seo-registry.md` · CHANGELOG.

## Open questions

- "La guía recomienda conceptos antes de un paso difícil" (KB 08 §8): what makes a stage difficult? Proposal: the stage's main can-do links to a concept whose error category is `active` for the learner. `[por confirmar]` — can be a follow-up if not decided.
- How many concepts for A1–B1 in the first catalog (content volume, risk R-7)?

## Follow-ups

## Close-out
