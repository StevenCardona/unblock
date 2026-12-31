# S08 — Web foundation

| Field | Value |
| --- | --- |
| Status | Done |
| Milestone | M1 — Look and shell ([roadmap](../context/project/roadmap.md)) |
| Areas | web |
| Branch | `spec/s08-web-foundation` |
| Depends on | S02, S06, S07 (shell and welcome wireframes) |
| Product (KB) | KB 16 §1–§3, §6, §8; KB 01 (value proposition for the welcome page) |
| Read first | [`frontend/`](../context/frontend/README.md) README, architecture, routing-and-rendering, data-and-state, i18n, seo, ui-and-accessibility |

## Goal

`apps/web` runs on port 3002 with the final structure: two root layouts (public `[locale]` and product), next-intl with `/` in Spanish and `/en` in English, tokens and shadcn themed, both HTTP clients and React Query with server prefetch, the SEO building blocks, the public welcome page (server-rendered, indexable) and the global states. Every later web spec only adds modules and routes.

## Scope

**In:**

- Next.js app (latest stable), `next.config.ts` (rewrites `/api/*` → `API_URL`, `transpilePackages`, `typedRoutes`, `cacheComponents`), `src/env.ts`, `.env.example`.
- Folders of [`frontend/architecture.md`](../context/frontend/architecture.md) §1 that are needed now; ESLint boundaries for the web.
- `src/i18n/` routing (locales es/en, `as-needed` for public paths) and request config; `proxy.ts` (locale routing for public paths only); `messages/es.json`, `en.json`; parity test.
- Tokens from DESIGN.md in `globals.css` (Tailwind v4), fonts with `next/font`, shadcn setup and the button. Dialog, sheet, tooltip and toast are added by the first spec that uses them.
- `shared/api/httpClient.ts`, `serverApi.ts`, `ApiError.ts`, `getQueryClient.ts`, `queryDefaults.ts`; `useApiErrorMessage`; `providers/AppProviders.tsx`.
- `shared/seo/`: `buildMetadata.ts`, `JsonLd.tsx`, `publicRoutes.ts`, `siteConfig.ts`; `app/sitemap.ts`, `app/robots.ts`; registry test.
- Public root layout + `PublicShell` + welcome page at `/` and `/en` with hero, highlights and FAQ from the KB value proposition, OG image, `Organization` + `WebSite` JSON-LD. CTAs point to `/sign-up` and `/sign-in` (screens arrive in S11).
- Product root layout with `noindex`, `AppShell` (top bar with a slot, bottom bar on phones, no sidebar: D-63) rendered on a placeholder `/map` page that only opens in development, `error.tsx`, `global-error.tsx`, not-found handling.

**Out (and where it goes):**

- Sentry for Next.js → S47 (D-79) · `FocusShell` → S19 · user menu → S11 · PWA → S09 · auth screens and guards with real sessions → S11 · final welcome copy and legal pages → S11.

## Product rules

- Spanish default, English selectable; exercises always English (KB 16 §2). Public `/` es, `/en` en; product without locale (D-52).
- Navigation: top bar with Mapa · Estudio, bottom bar on phones, no sidebar (KB 16 §3, D-63).
- Every route has SEO; product `noindex` (KB 16 §8, D-55).
- WCAG AA, keyboard, reduced motion (KB 16 §6).

## Design

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/`, `/en` | `generateMetadata` (es/en, canonical, hreflang), server sections, JSON-LD | `WelcomeHero`, `WelcomeHighlights`, `WelcomeHowItWorks`, `WelcomeWorlds`, `WelcomeFaq`, `WelcomeClosing` (server) | `/` · `/en` |
| `/robots.txt`, `/sitemap.xml` | Generated | — | — |

## Decisions

- `cacheComponents` works with next-intl and two root layouts; the findings are in D-78.
- Welcome copy draft from KB 01; the user approves it in S11 at the latest.

## Tasks

1. [x] Check versions (Next.js, React, next-intl, TanStack Query, Tailwind, shadcn) and the official guides for next-intl locale routing with mixed localized/non-localized routes and Cache Components; note with date.
2. [x] App setup, env validation, rewrites, ESLint boundaries for web elements.
3. [x] i18n routing + `proxy.ts` + messages + parity test.
4. [x] Tokens, fonts, shadcn init and theming; check AA in the browser.
5. [x] HTTP clients, `ApiError`, query client per request / browser singleton, providers.
6. [x] SEO building blocks + sitemap + robots + tests (metadata, registry vs `[locale]` routes).
7. [x] Public layout + welcome page es/en + OG image + JSON-LD.
8. [x] Product layout (`noindex`), `AppShell`, error and not-found states.
9. [x] Run against the API; Lighthouse on `/` and `/en`.
10. [x] Update the SEO registry status; close-out.

## Acceptance criteria

- [x] AC1 — `/` renders Spanish and `/en` English server-side (view source shows the content) · *verify:* curl / view source.
- [x] AC2 — Metadata: titles, descriptions, canonical, hreflang es/en/x-default, OG tags on both · *verify:* metadata tests + view source.
- [x] AC3 — `sitemap.xml` lists `/` and `/en`; `robots.txt` allows public, disallows `/api` and product paths · *verify:* curl.
- [x] AC4 — Product layout pages carry `noindex, nofollow` · *verify:* view source.
- [x] AC5 — `/api/*` through the web origin reaches the API (rewrite) · *verify:* curl on :3002.
- [x] AC6 — Lighthouse on `/` (mobile): SEO 100, accessibility ≥ 95, LCP ≤ 2.0 s locally on a production build · *verify:* report in close-out.
- [x] AC7 — Shell is correct at 360, 768, 1024, 1440 and works with keyboard only · *verify:* screenshots.
- [x] AC8 — es/en message parity test and boundaries lint pass in CI.

## Docs to update

- [x] `frontend/*` if a pattern changed · `seo-registry.md` (status `built`) · `decisions.md` (Cache Components / next-intl findings) · CHANGELOG.

## Open questions

Resolved 2026-12-31 with the user: no sidebar, Sentry in S47, and only the packages that S08 uses. Zustand, PostHog, nuqs and Motion come with the specs that need them.

## Follow-ups

- S11: approve the welcome texts, which are the draft of the wireframe; the sign-up and sign-in links stop leading to the not-found page.
- S11: add the legal paths to the `matcher` of `proxy.ts`.
- S47: `API_URL` and `NEXT_PUBLIC_SITE_URL` are read when the web is built (rewrites, sitemap), so each environment needs its own build or both values at build time.
- Delete the type in `src/i18n/getUrlLocale.ts` when a newer Next.js generates it.

## Close-out

Closed on 2026-12-31. Versions checked that day: Next.js 16.5.3, React 19.3.1, next-intl 4.17.5, TanStack Query 5.109.0, Tailwind 4.3.5.

| AC | Evidence (2026-12-31, production build unless noted) |
| --- | --- |
| AC1 | `/` answers 200 with `lang="es"` and the Spanish title and H1 in the HTML; `/en` the same in English |
| AC2 | `[locale]/page.test.ts` (title, lengths, canonical, hreflang in both languages) and the tags read in the HTML; the preview images are 1200×630 with the title in each language |
| AC3 | `sitemap.xml` lists both URLs with their alternates; `robots.txt` allows public paths and disallows `/api/` and the product paths; on localhost it disallows everything |
| AC4 | `/map` in development: `noindex, nofollow` |
| AC5 | `/api/v1/nothing` on :3002 gives the API's own 404 `route.not_found` with its request id |
| AC6 | Lighthouse 13.9.1 mobile, `/` and `/en`: SEO 100, accessibility 100, best practices 100, LCP 0.8 s. Performance went from 71 to 99 between runs because the blocking time varied from 120 ms to 2.6 s; the longest task in the report is the browser's own, not our code |
| AC7 | `/map` (development) and `/` in headless Chrome at 360, 768, 1024 and 1440: no overflow, no console errors, every target at least 44 px; the Tab key reaches every link in order, starting with "skip to content", with a visible focus ring |
| AC8 | `messages.test.ts` and ESLint pass locally; four forbidden imports and uses were tried and all four were reported. CI runs the same commands on the PR |

**Deviations:**

- AC5 named `/api/health`, which does not exist: the health check of the API is `/health`, outside `/api`.
- Dialog, sheet, tooltip and toast are not installed: nothing in S08 uses them. JetBrains Mono is not loaded for the same reason.
- `FocusShell` stays in S19 and the user menu in S11, which need it and can test it.
- A `notFound()` inside a product page answers 200 with `noindex` (Next.js sends the shell first). Unknown URLs answer 404.

**Simplicity check:** one package outside the first list, `server-only`, keeps server code out of the browser. No component, hook or endpoint exists without a use, except the two HTTP clients, the query client and `useApiErrorMessage`, which the spec asks for and S11 is the first to call.
