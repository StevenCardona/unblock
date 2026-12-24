# S41 — Admin templates and study content

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M8 — Admin ([roadmap](../context/project/roadmap.md)) |
| Areas | admin · api · db · ai |
| Branch | `spec/s41-admin-templates-study-content` |
| Depends on | S40, S30, S31, S33 |
| Product (KB) | KB 11 §2.3 (other rows); KB 08 §2, §5; KB 13 §2 (legal versions); D-15 |
| Read first | [`frontend/admin.md`](../context/frontend/admin.md), [`ai/prompts.md`](../context/ai/prompts.md) |

## Goal

Editors manage the rest of the content with the same draft/publish/version pattern: exercise templates, concepts and glossary (with AI drafts to review, approve and regenerate audio), onboarding questions, the gamification catalog (quests, achievements, store items), notification templates with A/B variants, and the legal texts with versions that trigger re-acceptance.

## Scope

**In:**

- Content state (S40 pattern) applied to `exercise_templates`, `concepts`, `glossary_terms`, `onboarding_questions`/`options`, `quests`, `achievements`, `store_items`, `notification_templates`, `legal_documents` (created in S10 with placeholder versions).
- AI drafts: "Generar borrador" for concepts (per can-do / error category) and glossary terms (per category/role) via `content.draft` → draft rows to review; "Regenerar audio" for glossary (new TTS, cache replaced).
- Templates: type, skills split, timers, rubric, link to the active prompt version (prompts themselves in S42).
- Legal: publishing a new version of a mandatory text makes S36's re-accept prerequisite apply; public legal pages (S11) read the published version.
- Store items: price, image (upload), rarity, linked avatar part.
- Admin web features for each content kind with forms, previews (concept card, notification text with variables, legal markdown preview rendered safely without raw HTML).

**Out (and where it goes):**

- Prompts, AI routes, golden sets, review queue → S42 · settings and plans → S43.

## Product rules

- Editable fields per content kind (KB 11 §2.3); draft → published with versions, archive not delete.
- Concepts and glossary: AI draft → editor review → approve and publish (KB 08 §2, §5, D-15).
- Changing a mandatory legal text asks users to accept again (KB 13 §2).

## Design

### API

Same route shape as S40 (`/api/admin/content/:entity…`) with `entity` ∈ `exercise-templates`, `concepts`, `glossary-terms`, `onboarding-questions`, `quests`, `achievements`, `store-items`, `notification-templates`, `legal-documents`, plus:

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `POST /api/admin/content/concepts/drafts` | admin `content_editor`, `super_admin` | `ai` | Generates draft concepts for given can-dos/categories (job) |
| `POST /api/admin/content/glossary-terms/drafts` | same | `ai` | Generates draft terms (job) |
| `POST /api/admin/content/glossary-terms/:id/audio` | same | `ai` | Regenerates term and example audio |

### Data

Status/version columns on the listed tables (data-model updated).

### Jobs · AI

`content.generate_drafts` (job), `content.draft`, `speech.synthesize`.

## Decisions

## Tasks

1. [ ] Migration: content state on listed tables; legal texts from S11 become v1.
2. [ ] Admin use cases + routes per entity + audit + tests.
3. [ ] Draft generation job + audio regeneration + tests with the fake AI.
4. [ ] Legal publish → re-accept wiring; public legal pages read the published version.
5. [ ] Admin screens with previews.
6. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — Each content kind can be drafted, edited, published and archived, with audit · *verify:* tests + manual.
- [ ] AC2 — Generating concept drafts creates reviewable drafts that learners never see until published · *verify:* test.
- [ ] AC3 — Regenerating glossary audio replaces the cached file · *verify:* test.
- [ ] AC4 — Publishing a new terms version asks learners to accept again · *verify:* test + manual.
- [ ] AC5 — Legal previews render Markdown without raw HTML · *verify:* component test.

## Docs to update

- [ ] `data-model.md` · `api-access.md` · `jobs.md` · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
