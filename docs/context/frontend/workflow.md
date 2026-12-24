# Frontend — workflow

Recipes for `apps/web` and `apps/admin`. Process: [`../../../AGENTS.md`](../../../AGENTS.md). Where things go: [`architecture.md`](architecture.md).

---

## Before any change

Read [`architecture.md`](architecture.md) → the KB file of the area → [`../../design/DESIGN.md`](../../design/DESIGN.md) → the S07 wireframe of the screen with its states → the active spec. The API shape is in `packages/contracts` and Scalar (`http://localhost:5446/docs`): never call an endpoint or read a field that is not there.

## Running it

```bash
pnpm dev                                  # api :5446 + worker, web :3002, admin :3003
pnpm --filter @unblock/web dev            # only the web (the API must be running)
```

`apps/web/.env.local` and `apps/admin/.env.local` (copy their `.env.example`). A phone on the same Wi-Fi opens `http://<PC IP>:3002` (allowed dev origins in `next.config.ts`); push and install need HTTPS or `localhost` ([`pwa.md`](pwa.md)).

## Adding a screen

1. **Access and SEO rows** — the screen's row in [`feature-access.md`](feature-access.md) §4 and [`seo-registry.md`](seo-registry.md).
2. **API function** — `modules/<module>/apis/<resource>Api.ts`, receives the client, typed with `@unblock/contracts`.
3. **Query options + hook** — `hooks/<thing>QueryOptions.ts` and `hooks/use<Thing>.ts` (keys in `<module>QueryKeys.ts`; mutations invalidate every key they change).
4. **Components** — presentational, in `components/` (a folder only for a composite one).
5. **Screen** — `screens/<Name>Screen.tsx`: hooks + states (loading, empty, error, ready) + composition.
6. **Page** — `src/app/.../page.tsx`: `generateMetadata` with `buildMetadata`, params validation, server prefetch of above-the-fold queries, `HydrationBoundary` + `Suspense` + screen ([`routing-and-rendering.md`](routing-and-rendering.md) §2). Route builder in `shared/constants/routes.ts`.
7. **Text** — keys in `messages/es.json` and `messages/en.json` (metadata included), KB tone and glossary.
8. **Tests** — logic next to its file; metadata test for public pages; Playwright if it is part of a critical flow.
9. **Check** — in the browser against the running API, at 360 px and desktop, in es and en (`playwright-cli` / `next-dev-loop` skills).

## Adding a public (indexable) page

Everything above, plus: route under `app/[locale]/`, entry in `shared/seo/publicRoutes.ts`, `opengraph-image.tsx`, JSON-LD if it applies, server components for the content, `'use cache'` with a `cacheLife`, budgets of [`seo.md`](seo.md) §7 checked with Lighthouse.

## Adding a component

- Used by one module → that module's `components/`.
- Part of a module's public face used by another module (e.g. `AvatarFigure`) → stays in its module's `components/`; the other module imports it.
- Generic and used by 2+ modules (no module knowledge) → `shared/components/`.
- A new shadcn primitive → `pnpm dlx shadcn@latest add <name>` in the app; theme it with tokens.

## Adding an exercise view

[`player.md`](player.md) §1: folder in `exercise-views/`, one registry line, states tested; timers, recorder and integrity stay in the player.

## Adding a client store

Only for a client-only flow, justified in the spec and added to [`data-and-state.md`](data-and-state.md) §6.

## UI checklist (every frontend spec)

- [ ] Matches the S07 wireframe with loading, empty, error and success states
- [ ] Page follows the page contract: metadata, params, prefetch, boundaries — nothing else
- [ ] SEO registry row updated; public pages: canonical, hreflang, OG, sitemap, metadata test, budgets
- [ ] Feature-access row updated; locked states handled from API codes
- [ ] Tokens only, no hex; hover, focus, active, disabled states
- [ ] Desktop first and perfect at 360 px; bottom navigation and thumb-reachable actions on mobile
- [ ] All text from the messages files, es and en, glossary words, KB tone
- [ ] Keyboard, visible focus, AA contrast, reduced motion
- [ ] ESLint boundaries green; no API type copied by hand
- [ ] Checked in the browser against the running API, desktop and mobile width
