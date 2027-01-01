# S14 — Avatar builder

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s14-avatar-builder` |
| Depends on | S13, S06 (illustration style and parts art) |
| Product (KB) | KB 03 §3 q15, §5; KB 16 §4 #8; KB 09 §7 (store items as avatar parts) |
| Read first | [`frontend/architecture.md`](../context/frontend/architecture.md) §2–§4, [`frontend/ui-and-accessibility.md`](../context/frontend/ui-and-accessibility.md) |

## Goal

The learner builds a 2D character from parts — face shape, skin tone, hair and colour, eyes, eyebrows, facial hair, glasses, clothes and colour, accessory — inside the onboarding (question 15) and later from `/avatar`. The avatar is saved as configuration and rendered on the client by one reusable `AvatarFigure` component used by the map and profile.

## Scope

**In:**

- Table `avatars` (config jsonb, source `builder`); a parts catalog as typed seed data (part kind, option key, asset key, colourable) — store-only parts are marked but locked until S29.
- API: get my avatar + catalog; save my avatar (validated against the catalog).
- Web `modules/avatar`: `AvatarScreen` (`/avatar`), builder components, `AvatarFigure` (public face of the module), onboarding question 15, added to the seeds with its type `avatar` (S13 did not seed it).
- Asset pipeline for parts (SVG/PNG layers from S06), loaded lazily.

**Out (and where it goes):**

- Store purchases and equipping bought items → S29 · AI avatar from photo → backlog #4.

## Product rules

- MVP: builder with the listed parts; everything unlocked except store items (KB 03 §5).
- Saved as JSON of parts, rendered on the client (KB 03 §5).
- `/avatar` also shows inventory and store items (KB 16 §4 #8) — inventory/store parts arrive in S29.

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/me/avatar` | session | — | `reads` | Current config (or default) |
| `GET /api/avatar-parts` | session | — | `reads` | Catalog with lock state per option |
| `PUT /api/me/avatar` | session | `onboarding` step or completed | `writes` | Validates every part exists and is unlocked; saves |

### Data

`avatars` (data-model §2). Catalog seed in `packages/db/src/seeds/avatar/parts.ts` (code-owned until the admin edits store items in S41).

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/avatar` | Metadata (`noindex`), prefetch avatar + catalog | `AvatarScreen`, `AvatarBuilder`, `PartPicker`, `ColorSwatches`, `AvatarFigure` | `/avatar` |

## Decisions

- Layered SVG rendering (no canvas) for accessibility and crisp scaling; Rive animation of the avatar on the map is out of scope here.

## Tasks

1. [ ] Parts catalog seed (from S06 art) + `avatars` table + migration.
2. [ ] Use cases + routes + tests (unknown part → 400, locked part → `avatar.part_locked`).
3. [ ] `AvatarFigure` renderer + builder components; random/default config.
4. [ ] Add onboarding question 15 (seed, type and component) using the builder; `/avatar` screen.
5. [ ] Messages, SEO row, accessibility (part pickers keyboard-usable, labels for colours).
6. [ ] Manual check desktop + mobile; close-out.

## Acceptance criteria

- [ ] AC1 — Onboarding shows the builder as step 15 and saves the avatar · *verify:* manual.
- [ ] AC2 — `/avatar` edits and saves; reload shows the same avatar · *verify:* manual.
- [ ] AC3 — A locked (store) part cannot be saved · *verify:* route test.
- [ ] AC4 — `AvatarFigure` renders the same config identically in the builder and a test harness at 3 sizes · *verify:* component test / screenshot.
- [ ] AC5 — Builder usable with keyboard; colour choices have text labels · *verify:* manual.

## Docs to update

- [ ] `data-model.md` · `api-access.md` · `seo-registry.md` · CHANGELOG.

## Open questions

- Parts art: produced by whom and when (S06 open question).

## Follow-ups

## Close-out
