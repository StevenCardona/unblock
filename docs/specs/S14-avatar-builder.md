# S14 — Avatar builder

| Field | Value |
| --- | --- |
| Status | Done |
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

- Table `avatars` (config jsonb); the catalog of pieces and options as a constant of `packages/contracts`, shared by the API and the web. Only free pieces: store items arrive with S29.
- API: get my avatar; save my avatar (validated against the catalog).
- Web `modules/avatar`: `AvatarScreen` (`/avatar`), builder components, `AvatarFigure` (public face of the module), onboarding question 15, added to the seeds with its type `avatar` (S13 did not seed it).
- The pieces, drawn as SVG layers in the web in the flat style of S06; the colours change in code.

**Out (and where it goes):**

- Store items, their locks and equipping them → S29 · AI avatar from photo → backlog #4.

## Product rules

- MVP: builder with the listed parts; everything unlocked except store items (KB 03 §5).
- Saved as JSON of parts, rendered on the client (KB 03 §5).
- `/avatar` also shows inventory and store items (KB 16 §4 #8) — inventory/store parts arrive in S29.

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/me/avatar` | session | — | `reads` | Current config (or default) |
| `PUT /api/me/avatar` | session | — | `writes` | Validates that every piece has a known option; saves |

### Data

`avatars` (data-model §2). In the onboarding, question 15 is saved like any other step (`PUT /api/onboarding/steps/15`), and its answer is projected to `avatars`.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/avatar` | Metadata (`noindex`), prefetch avatar | `AvatarScreen`, `AvatarBuilder`, `PartPicker`, `AvatarFigure` | `/avatar` |

## Decisions

- Layered SVG rendering (no canvas) for accessibility and crisp scaling; Rive animation of the avatar on the map is out of scope here.

- Approved by the user on 2027-01-01: Claude draws the missing pieces in the flat style, and the final art may replace them; store pieces and the "locked piece" check wait for S29; the catalog lives in shared code without an endpoint of its own; the character can be saved during the onboarding (D-88).

## Tasks

1. [x] Parts catalog + `avatars` table + migration.
2. [x] Use cases + routes + tests (unknown piece or option → 400).
3. [x] `AvatarFigure` renderer + builder components; random/default config.
4. [x] Add onboarding question 15 (seed, type and component) using the builder; `/avatar` screen.
5. [x] Messages, SEO row, accessibility (part pickers keyboard-usable, labels for colours).
6. [x] Manual check desktop + mobile; close-out.

## Acceptance criteria

- [x] AC1 — Onboarding shows the builder as step 15 and saves the avatar · *verify:* manual.
- [x] AC2 — `/avatar` edits and saves; reload shows the same avatar · *verify:* manual.
- AC3 — A locked (store) part cannot be saved · moved to S29, with the store items.
- [x] AC4 — `AvatarFigure` renders the same config identically in the builder and a test harness at 3 sizes · *verify:* component test / screenshot.
- [x] AC5 — Builder usable with keyboard; colour choices have text labels · *verify:* manual.

## Docs to update

- [x] `data-model.md` · `api-access.md` · `seo-registry.md` · CHANGELOG.

## Open questions

None.

## Follow-ups

- S29: store pieces in the catalog, their lock per learner (`avatar.part_locked`, AC3) and the modal of the locked item.
- S15: the map uses `AvatarFigure`. The saved message may then say that the character is on the map, as the wireframe does.

## Close-out

Closed on 2027-01-01. Migration `0005` and question 15 are applied to the Neon `dev` branch.

| AC | Evidence (2027-01-01) |
| --- | --- |
| AC1 | Chrome with the real API, Spanish at 1440 px and English at 360 px: question 15 of 15 shows the builder, and the character is saved; `onboarding.routes.test.ts` |
| AC2 | Chrome: `/avatar` opens with the character of the onboarding, saves another one and shows the same drawing after a reload; `avatar.routes.test.ts` |
| AC4 | Chrome: 30 random characters drawn by `AvatarFigure` at 40, 112 and 320 px have the same markup, and every shape keeps its place and proportion (largest difference 0.002 %) |
| AC5 | Chrome: tabs and options change with the arrows; every colour has a name for screen readers, and the chosen one is written |

**Deviations from the wireframe:** face shape, eyebrows, facial hair and glasses are added, because KB 03 §5 asks for them; no store items, prices or link to the store until S29; the drawing does not move.

**Who finished the onboarding before S14** is not asked again: they have the default character and change it in `/avatar`, from the user menu.

**Simplicity check:** no new package, and no catalog table or endpoint while it is the same for everyone.
