# S40 — Admin curriculum CMS

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M8 — Admin ([roadmap](../context/project/roadmap.md)) |
| Areas | admin · api · db · repo (e2e) |
| Branch | `spec/s40-admin-curriculum-cms` |
| Depends on | S38, S15 |
| Product (KB) | KB 11 §2.3 (curriculum rows); KB 06 |
| Read first | [`frontend/admin.md`](../context/frontend/admin.md), [`backend/data.md`](../context/backend/data.md) (status and versions) |

## Goal

Content editors manage the curriculum without code: seasons and worlds, stages, guides, can-do statements, role scenarios, tips and error categories, each with `draft` → `published` status and versions; published content is archived, never deleted. Learners only ever see published content. E2E flow 5 runs in CI.

## Scope

**In:**

- Shared content-state pattern for curriculum tables: `status` (`draft` · `published` · `archived`), `version`, `published_at`, `published_by`; editing a published row creates a new draft version; publishing archives the previous one.
- API admin routes per entity (`content_editor`, `super_admin`): list, get, create draft, update draft, publish, archive, reorder (worlds, stages).
- Image upload for world and guide illustrations (presigned, image types only, size limit).
- Learner read paths (S15, S22) filter `published` only (already true; tests added).
- Admin web `content` module features: seasons & worlds, stages, guides (base lines per moment), can-do, scenarios, tips, error categories — data tables + forms (React Hook Form + Zod from contracts) + publish/archive dialogs + reorder.
- E2E flow 5 (editor edits a world title → publishes → learner map shows it).

**Out (and where it goes):**

- Templates, concepts, glossary, onboarding, gamification, notifications, legal → S41.

## Product rules

- What can be edited per entity (KB 11 §2.3).
- Every content has `draft` → `published` and a version; published content is archived, not deleted (KB 11 §2.3).
- Every change audited (KB 11 §1).

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `GET /api/admin/content/:entity` | admin `content_editor`, `super_admin` | `admin` | Paged list with status filter (`entity` ∈ seasons, worlds, stages, guides, can-do-statements, role-scenarios, tips, error-categories) |
| `GET /api/admin/content/:entity/:id` | same | `admin` | Detail with versions |
| `POST /api/admin/content/:entity` | same | `admin` | Creates a draft (audited) |
| `PATCH /api/admin/content/:entity/:id` | same | `admin` | Updates a draft, or creates a new draft version of a published row |
| `POST /api/admin/content/:entity/:id/publish` | same | `admin` | Publishes; archives the previous version |
| `POST /api/admin/content/:entity/:id/archive` | same | `admin` | Archives |
| `PUT /api/admin/content/:entity/order` | same | `admin` | Reorders (worlds, stages) |
| `POST /api/admin/uploads/images` | same | `uploads` | Presigned image upload |

Each entity has its own Zod schema and use cases in its owning module (`curriculum`, `exercises` for error categories); the `:entity` path segment is a closed enum, not a generic repository.

### Data

Status/version columns on the curriculum tables (data-model §3 updated).

### Web (admin)

`/content/worlds`, `/content/stages`, `/content/guides`, `/content/can-do`, `/content/scenarios`, `/content/tips`, `/content/error-categories` (roles `content_editor`, `super_admin`).

## Decisions

- Versioning by row (new draft row per published edit, linked by `content_key`) rather than a separate history table — simple queries for "published only".

## Tasks

1. [ ] Migration: status/version columns + `content_key` + indexes; backfill seeds as `published` v1.
2. [ ] Content-state rules (pure) + tests (publish archives previous; learner reads never see drafts).
3. [ ] Admin use cases + routes per entity + audit + tests.
4. [ ] Image upload.
5. [ ] Admin screens per entity.
6. [ ] E2E flow 5 + CI.
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — An editor creates, edits and publishes each entity; learners see only published content · *verify:* tests + manual.
- [ ] AC2 — Editing a published row creates a draft; publishing archives the old version; nothing is deleted · *verify:* tests.
- [ ] AC3 — Every write has an audit entry with before/after · *verify:* tests.
- [ ] AC4 — `support` and `analyst` get 403 · *verify:* role-matrix test.
- [ ] AC5 — E2E flow 5 passes locally and in CI · *verify:* CI run.

## Docs to update

- [ ] `data-model.md` §3 · `backend/data.md` (content state) · `api-access.md` · `engineering/testing.md` (flow 5) · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
