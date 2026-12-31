# Frontend — overview

`apps/web` (learner PWA, Next.js) and `apps/admin` (internal panel, Next.js). **The frontends show; the API decides** (D-03). Status: planned, built from S08.

## 1. Read order

| File | Owns |
| --- | --- |
| This file | What the frontends are, the stack and why, credentials |
| [`architecture.md`](architecture.md) | `apps/web` structure, modules, module anatomy, import rules |
| [`routing-and-rendering.md`](routing-and-rendering.md) | Route tree, what a `page.tsx` contains, server vs client components, caching, guards |
| [`data-and-state.md`](data-and-state.md) | HTTP clients, React Query (server prefetch + client), mutations, errors, where each state lives |
| [`seo.md`](seo.md) | SEO guidelines: metadata, canonical, hreflang, sitemap, robots, structured data, performance |
| [`seo-registry.md`](seo-registry.md) | The living table of every route's SEO — updated by every spec that touches a route |
| [`feature-access.md`](feature-access.md) | What each screen shows by session, journey state, plan feature and role |
| [`i18n.md`](i18n.md) | Locales in URLs (public) and in the profile (app), messages, formatting |
| [`ui-and-accessibility.md`](ui-and-accessibility.md) | Tokens, shadcn/ui, responsive, motion, accessibility |
| [`pwa.md`](pwa.md) | Manifest, service worker, install, push, offline page |
| [`player.md`](player.md) | The exercise player: registry of views, timers, recorder, integrity |
| [`admin.md`](admin.md) | Differences of `apps/admin` |
| [`workflow.md`](workflow.md) | Recipes and the UI checklist |

Also: code rules [`../engineering/`](../engineering/README.md) · visual system [`../../design/DESIGN.md`](../../design/DESIGN.md) · screens and copy [`../knowledge-base/16-interfaz-y-copy.md`](../knowledge-base/16-interfaz-y-copy.md).

## 2. Principles

- **The frontends show; the API decides.** No level, score, XP, unlock or entitlement is computed here. Forms validate UX only (required, lengths) with the contract schemas.
- **Types come from the contract.** Every API type is imported from `@unblock/contracts`; nothing is copied by hand.
- **Server first, interactive where needed.** Pages are server components that set metadata, read params and prefetch data; interactivity lives in client components below them ([`routing-and-rendering.md`](routing-and-rendering.md)).
- **Find anything by its name.** Module = product area of the KB; screen = route; identical folder layout in every module; import rules enforced by ESLint.
- **Every screen has its states** (loading, empty, error, success; mobile and desktop) and its SEO row.

## 3. Stack — what and why

| Concern | Choice | Why | Rejected (and why) |
| --- | --- | --- | --- |
| Framework | **Next.js (App Router, latest stable)** + React + TypeScript strict | The user's choice; server components for SEO and fast first paint, file routing, metadata API, image/font optimisation, PWA support | Vite SPA (no SSR → weak SEO on public pages), Remix/React Router framework (smaller ecosystem for our libraries) |
| Server state | **TanStack Query** | Cache, dedupe, retries, invalidation, server prefetch + hydration (official Next.js pattern) | SWR (weaker mutations/invalidation), server components only (the player, map and forms are highly interactive) |
| HTTP | axios wrapped once (`shared/api/httpClient.ts`) in the browser; `fetch` in `shared/api/serverApi.ts` on the server | Interceptors for the problem shape on the client; `fetch` is native and cache-aware on the server | Two clients per module, `fetch` scattered in components |
| Client state | **Zustand** — only listed client flows | Tiny, no boilerplate, selector-based re-renders | Redux Toolkit (ceremony for little client state), Context for fast-changing state (re-renders) |
| URL state | **nuqs** | Typed search params; shareable filters and tabs | Hand-parsed `useSearchParams` |
| Forms | react-hook-form + zod | Performant, schema reuse from contracts | Formik (slower, less TS) |
| i18n | **next-intl** | App Router native, server + client, typed messages, locale routing for public pages | i18next (more setup for RSC) |
| UI | Tailwind CSS v4 + **shadcn/ui** + lucide-react | Owned component code themed with our tokens; accessible Radix primitives | MUI/Chakra (fight the brand, heavier) |
| Animation | Motion (Framer Motion) · Rive (avatar, guides, celebrations) | Declarative UI motion; Rive for game-like interactive art | Lottie (no interactivity state machines) |
| PWA | **Own service worker** (`public/sw.js`) | Without offline data it is a short file, and it works with any bundler (D-80) | Serwist (its Turbopack route fixes options that Cache Components rejects), next-pwa (unmaintained) |
| Auth client | Better Auth React client | Same library as the API | — |
| Analytics / errors | posthog-js (masked) · @sentry/nextjs | D-25 | — |
| Tests | Vitest + Testing Library · Playwright | [`../engineering/testing.md`](../engineering/testing.md) | Jest (slower, ESM friction) |

## 4. Rendering in one paragraph

Public pages (welcome, legal, future marketing pages) are **server-rendered and cached** for SEO, in Spanish at `/` and English at `/en`. Product pages (`/map`, `/study`, `/play/...`) require a session: their `page.tsx` runs on the server, prefetches the screen's main queries with the user's cookie, and hydrates a client screen; they are `noindex`. Details: [`routing-and-rendering.md`](routing-and-rendering.md).

## 5. Credentials (`apps/web/.env.local`)

Each app has its own env file; the web never sees server secrets (D-47).

| Key | Public | Use |
| --- | --- | --- |
| `API_URL` | no (server only) | Rewrite target and server-side prefetch base (`http://localhost:5446`) |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical URLs, sitemap, Open Graph (`http://localhost:3002` locally) |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | yes | Push subscription (public by design) |
| `NEXT_PUBLIC_POSTHOG_KEY` · `NEXT_PUBLIC_POSTHOG_HOST` | yes | Product analytics |
| `NEXT_PUBLIC_SENTRY_DSN` | yes | Error reporting |
| `SENTRY_AUTH_TOKEN` | no (build only) | Source maps upload (production builds, S47) |

Validated at build/start with a Zod schema in `src/env.ts` (server and client parts separated). Never a secret in `NEXT_PUBLIC_*`.
