# S31 — Stage notes and glossary

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M6 — Study ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web · ai |
| Branch | `spec/s31-stage-notes-glossary` |
| Depends on | S30 |
| Product (KB) | KB 08 §3, §5; D-19 (only voice outside exercises) |
| Read first | [`backend/jobs.md`](../context/backend/jobs.md), [`ai/speech.md`](../context/ai/speech.md) (TTS cache) |

## Goal

After every stage, final challenge and placement test the learner gets automatic notes — key phrases with audio, concepts used, their errors with corrections, their best answer and the tip — organised season → world → stage with a search. A technical and office glossary with cached audio is available even before the placement test, with the learner's role and stack first, and exercise texts link known words to their card.

## Scope

**In:**

- Tables `stage_notes` (per session: key phrases, concept ids, errors, best answer, tip id, kind `stage` · `final_challenge` · `placement`), `glossary_terms` (term, category, meaning es/en, example, level, roles, stack tags, audio keys, status).
- Job `notes.build` on stage/placement finished: assembles the note from session data (no AI call; the best answer is the highest-scored production attempt with its corrected version).
- Initial glossary: script drafts terms with `content.draft`; user review; seeded `published`; TTS for term and example generated once and cached (`tts_cache`).
- Use cases: list notes (tree + search), get note, list glossary (filters: category, level; order role/stack first), get term (+ audio URLs).
- Word links: exercise content lists glossary terms present in the text; the player highlights them and opens the term sheet.
- Web: `/study/notes` (tree + search + world concepts on top), note detail, `/study/glossary` with 🔊, term sheet in the player.

**Out (and where it goes):**

- ⭐ save from notes and glossary → S32 · admin glossary editor → S41 · public glossary pages → phase 2 backlog candidate.

## Product rules

- Notes contents and organisation; placement and final-challenge notes included; world concepts on top (KB 08 §3). Table named `stage_notes` (glossary term "stage"; KB 08 says `step_notes` — see open question).
- Glossary fields, categories, cached TTS generated once and served to all; only voice outside exercises; drafted by AI and approved; role and stack first; visible before placement (KB 08 §5, D-19).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/me/notes` | session | placement confirmed | `reads` | Notes tree (season → world → stage) with search `q` |
| `GET /api/me/notes/:noteId` | session | owner | `reads` | Note detail with audio URLs for key phrases |
| `GET /api/glossary` | session | onboarding completed | `reads` | Published terms, filters, personalised order |
| `GET /api/glossary/:termId` | session | onboarding completed | `reads` | Term with audio URLs |

### Data

Tables above (data-model §6). Search with Postgres full-text on the note's phrases (es/en config).

### Jobs · AI

`notes.build`. `content.draft` (offline script), `speech.synthesize` (cached).

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/study/notes` | Prefetch tree | `NotesScreen`, `NotesTree`, search with nuqs | new row |
| `/study/notes/[noteId]` | Params validation, prefetch note | `NoteScreen` | new row |
| `/study/glossary` | Prefetch first page | `GlossaryScreen`, `GlossaryTermSheet` | new row |

## Decisions

## Tasks

1. [ ] Tables + migration.
2. [ ] Notes job + tests (stage, final challenge, placement; idempotent).
3. [ ] Glossary draft script + review + seed + TTS cache.
4. [ ] Use cases + routes + tests.
5. [ ] Notes and glossary screens; term highlighting in the player.
6. [ ] SEO rows; manual check; close-out.

## Acceptance criteria

- [ ] AC1 — Finishing a stage creates its note with the five KB parts · *verify:* job test + manual.
- [ ] AC2 — The placement creates a note titled with its date · *verify:* manual.
- [ ] AC3 — Notes search finds a key phrase · *verify:* test.
- [ ] AC4 — Glossary audio is generated once and served from cache to two learners · *verify:* test (one synthesize call).
- [ ] AC5 — The glossary is visible before placement, with role/stack terms first · *verify:* manual.
- [ ] AC6 — A glossary word in an exercise text opens its sheet · *verify:* manual.

## Docs to update

- [ ] `data-model.md` §6 · `api-access.md` · `jobs.md` · `seo-registry.md` · KB 08 §3 (`stage_notes`, with the user's OK) · CHANGELOG.

## Open questions

- KB 08 §3 uses `step_notes`; glossary and data model use `stage_notes`. Proposal: fix KB 08 to `stage_notes`. `[por confirmar]`
- Glossary size for the first release (terms per category).

## Follow-ups

## Close-out
