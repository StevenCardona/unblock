# S08 — Web foundation

| Field | Value |
| --- | --- |
| Status | Draft |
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
- Tokens from DESIGN.md in `globals.css` (Tailwind v4), fonts with `next/font`, shadcn init + base primitives used by the shell (button, dialog, sheet, tooltip, toast).
- `shared/api/httpClient.ts`, `serverApi.ts`, `ApiError.ts`, `getQueryClient.ts`, `queryDefaults.ts`; `useApiErrorMessage`; `providers/AppProviders.tsx`.
- `shared/seo/`: `buildMetadata.ts`, `JsonLd.tsx`, `publicRoutes.ts`, `siteConfig.ts`; `app/sitemap.ts`, `app/robots.ts`; registry test.
- Public root layout + `PublicShell` + welcome page at `/` and `/en` with hero, highlights and FAQ from the KB value proposition, OG image, `Organization` + `WebSite` JSON-LD. CTAs point to `/sign-up` and `/sign-in` (screens arrive in S11).
- Product root layout with `noindex`, `AppShell` (sidebar, bottom nav, top bar with slots) rendered on a placeholder `/map` page behind a dev-only flag, `FocusShell`, `error.tsx`, `global-error.tsx`, not-found handling.
- Sentry for Next.js (disabled without DSN).

**Out (and where it goes):**

- PWA → S09 · auth screens and guards with real sessions → S11 · final welcome copy and legal pages → S11.

## Product rules

- Spanish default, English selectable; exercises always English (KB 16 §2). Public `/` es, `/en` en; product without locale (D-52).
- Navigation: sidebar on desktop (Mapa · Estudio · Perfil), bottom bar on mobile; top bar streak, gems, goal (KB 16 §3).
- Every route has SEO; product `noindex` (KB 16 §8, D-55).
- WCAG AA, keyboard, reduced motion (KB 16 §6).

## Design

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/`, `/en` | `generateMetadata` (es/en, canonical, hreflang), `setRequestLocale`, server sections, JSON-LD | `WelcomeHero`, `WelcomeHighlights`, `WelcomeFaq` (server) | `/` · `/en` |
| `/robots.txt`, `/sitemap.xml` | Generated | — | — |

## Decisions

- Verify `cacheComponents` with next-intl and the two-root-layout setup; verify `global-not-found` API. Record gaps as decision rows (D-54 may be updated).
- Welcome copy draft from KB 01; the user approves it in S11 at the latest.

## Tasks

1. [ ] Check versions (Next.js, React, next-intl, TanStack Query, Tailwind, shadcn, Sentry Next.js) and the official guides for next-intl locale routing with mixed localized/non-localized routes and Cache Components; note with date.
2. [ ] App setup, env validation, rewrites, ESLint boundaries for web elements.
3. [ ] i18n routing + `proxy.ts` + messages + parity test.
4. [ ] Tokens, fonts, shadcn init and theming; check AA in the browser.
5. [ ] HTTP clients, `ApiError`, query client per request / browser singleton, providers.
6. [ ] SEO building blocks + sitemap + robots + tests (metadata, registry vs `[locale]` routes).
7. [ ] Public layout + welcome page es/en + OG image + JSON-LD.
8. [ ] Product layout (`noindex`), `AppShell`, `FocusShell`, error and not-found states.
9. [ ] Sentry init; run against the API; Lighthouse on `/` and `/en`.
10. [ ] Update the SEO registry status; close-out.

## Acceptance criteria

- [ ] AC1 — `/` renders Spanish and `/en` English server-side (view source shows the content) · *verify:* curl / view source.
- [ ] AC2 — Metadata: titles, descriptions, canonical, hreflang es/en/x-default, OG tags on both · *verify:* metadata tests + view source.
- [ ] AC3 — `sitemap.xml` lists `/` and `/en`; `robots.txt` allows public, disallows `/api` and product paths · *verify:* curl.
- [ ] AC4 — Product layout pages carry `noindex, nofollow` · *verify:* view source.
- [ ] AC5 — `/api/health` through the web origin reaches the API (rewrite) · *verify:* curl on :3002.
- [ ] AC6 — Lighthouse on `/` (mobile): SEO 100, accessibility ≥ 95, LCP ≤ 2.0 s locally on a production build · *verify:* report in close-out.
- [ ] AC7 — Shell is correct at 360, 768, 1024, 1440 and works with keyboard only · *verify:* screenshots.
- [ ] AC8 — es/en message parity test and boundaries lint pass in CI.

## Docs to update

- [ ] `frontend/*` if a pattern changed · `seo-registry.md` (status `built`) · `decisions.md` (Cache Components / next-intl findings) · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
