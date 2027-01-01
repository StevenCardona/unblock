# Frontend — routing and rendering

The route tree, what a `page.tsx` contains, how pages render and how guards work. Locales: [`i18n.md`](i18n.md). SEO: [`seo.md`](seo.md).

---

## 1. Route tree (`apps/web/src/app`)

Two root layouts: one for **public, indexable pages** (locale in the URL) and one for the **product** (locale from the profile). Paths come from KB 16 §4.

```text
src/app/
  sitemap.ts  robots.ts  manifest.ts  apple-icon.png  global-error.tsx  global-not-found.tsx
  [locale]/                                PUBLIC — root layout #1, <html lang={locale}>, indexable
    layout.tsx                             PublicShell, metadata defaults, hreflang
    page.tsx                               /  (es)  ·  /en  (en)            Welcome
    terms/page.tsx  privacy/page.tsx       /terms · /en/terms …             Legal documents
    opengraph-image.tsx                    generated OG image per locale
  (product)/                               PRODUCT — root layout #2, locale from profile cookie, noindex
    layout.tsx                             AppProviders, robots noindex
    offline/page.tsx                       "Sin conexión" fallback of the service worker
    (auth)/layout.tsx                      centred card; signed-in users → /map
      sign-in/page.tsx  sign-in/verify/page.tsx  sign-up/page.tsx  verify/page.tsx  forgot-password/page.tsx
    onboarding/layout.tsx                  session + onboarding pending
      page.tsx                             /onboarding
    (app)/layout.tsx                       session + onboarding done + AppShell (top bar + mobile bottom bar, no sidebar — D-63)
      error.tsx  loading.tsx
      map/page.tsx                         /map
      map/worlds/[worldKey]/page.tsx       /map/worlds/[worldKey]
      study/page.tsx  study/concepts/page.tsx  study/concepts/[slug]/page.tsx
      study/notes/page.tsx  study/glossary/page.tsx  study/saved/page.tsx  study/mistakes/page.tsx  study/review/page.tsx
      profile/page.tsx  profile/settings/page.tsx  profile/achievements/page.tsx
      store/page.tsx  avatar/page.tsx
    (focus)/layout.tsx                     session + FocusShell: no navigation (KB 16 §5)
      error.tsx
      play/stage/[stageId]/page.tsx  play/review/page.tsx  placement/page.tsx
```

- `[locale]` accepts only `es` and `en`. Cache Components does not allow `dynamicParams = false`, so every page and `generateMetadata` under `[locale]` reads the language with `getPublicLocale()`, which answers `notFound()` for anything else (`/foo` → `[locale]/not-found.tsx`, in Spanish). Spanish has no prefix (`/`), English is `/en` ([`i18n.md`](i18n.md) §2). Static product paths (`/map`) always win over the dynamic `[locale]` segment.
- Moving between the two root layouts is a full page load (Next.js rule). It happens only at sign-in/sign-out and when opening a legal page, which is acceptable.
- `global-not-found.tsx` covers the URLs that match no route (`/en/foo`). It has no root layout, so it draws the whole document and imports its own styles and fonts. Still an experimental flag in Next.js 16.5 (`experimental.globalNotFound`).
- Links and redirects use the builders of `shared/constants/routes.ts` (`routes.world(worldKey)`), never hand-written paths; `typedRoutes` catches broken paths at build time.

## 2. What a `page.tsx` contains

A page is **the server entry of a route**, not a one-line forwarder and not a screen. It does the work that only the route can do, and composes the screen. It must stay short (~20–40 lines) and readable top to bottom.

| A page does | A page never does |
| --- | --- |
| Export `metadata` / `generateMetadata` (title, description, canonical, robots) through `buildMetadata` | Contain UI markup beyond composing screens, sections and boundaries |
| Read and validate `params` / `searchParams` (Zod) and call `notFound()` for invalid ones | Contain business logic, formatting or state |
| **Prefetch** the screen's main queries on the server with the shared `queryOptions` | Fetch with ad-hoc `fetch` calls or call `apis/` directly |
| Wrap the client screen in `HydrationBoundary` and `Suspense` with the right fallback | Use `'use client'` |
| Compose server sections for public pages (hero, features, FAQ) and `JsonLd` | Read cookies or headers except through `serverApi` / session helpers |

Product page — prefetch + hydrate a client screen:

```tsx
// src/app/(product)/(app)/map/worlds/[worldKey]/page.tsx
export async function generateMetadata({ params }: WorldPageProps): Promise<Metadata> {
  const { worldKey } = await params;

  try {
    // Next.js joins this request with the one of the page
    const world = await getQueryClient().query(worldQueryOptions(serverApi, worldKey));

    return await buildMetadata({ titleKey: 'map.world.metaTitle', titleValues: { world: world.name }, indexable: false });
  } catch {
    return buildMetadata({ titleKey: 'map.metaTitle', indexable: false });
  }
}

export default async function WorldPage({ params }: WorldPageProps) {
  const { worldKey } = await params;
  const queryClient = getQueryClient();

  try {
    await queryClient.query(worldQueryOptions(serverApi, worldKey));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  // loading.tsx, next to the page, shows the skeleton meanwhile
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <WorldScreen worldKey={worldKey} />
    </HydrationBoundary>
  );
}
```

Public page — server-rendered, cached, composed of server sections:

```tsx
// src/app/[locale]/page.tsx
export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    locale: await getPublicLocale(),
    titleKey: 'marketing.welcome.metaTitle',
    descriptionKey: 'marketing.welcome.metaDescription',
    path: '/',
  });
}

export default async function WelcomePage() {
  await getPublicLocale();

  return (
    <>
      <WelcomeHero />
      <WelcomeHighlights />
      <WelcomeFaq />
      <WelcomeStructuredData />
    </>
  );
}
```

Why this shape (D-53): prefetching on the server removes the loading spinner of the first paint and gives search engines real HTML on public pages; keeping the page as the only place for metadata, params and prefetch means a reader opens one file to know everything the route does. Screens stay client components that read the same queries through `useQuery` / `useSuspenseQuery` with the same `queryOptions`, so the data is defined once.

What to prefetch: only the queries needed **above the fold** of the screen (the world, today's plan). Secondary data loads on the client. A page never awaits more than the screen needs to paint.

## 3. Server and client components

- Pages, layouts, public sections and static presentational components: **server**.
- Screens and components with state, effects, event handlers, browser APIs, React Query hooks or animations: **client** (`'use client'` at the top of the file).
- Server components never import a client-only module's internals; client components never import `server-only` code (ESLint + `server-only` package).

## 4. Caching (Cache Components)

- `cacheComponents: true` in `next.config.ts` (D-54). Public pages and their data are cached with `'use cache'` + `cacheLife` (e.g. legal documents: `minutes`, because the sign-up accepts the version in force); product pages are dynamic per user (cookies) and wrapped in `Suspense`.
- Public data of the API is read with `publicServerApi`, which sends no cookies, after `connection()`: the build runs without the API.
- Server prefetch of private data is never cached across users.
- React Query on the client keeps its own cache (`staleTime` 30 s defaults, [`data-and-state.md`](data-and-state.md) §3).
- `partialPrefetching: true` goes with it, as Next.js 16.5 recommends for new apps.
- The product root layout and `global-not-found.tsx` read the language from the visitor's cookie, so they export `instant = false`: they render per request and cannot be prerendered (D-78).
- Next.js sends the shell of a product page before the page runs, so a `notFound()` there shows the right screen and `noindex` but answers 200, not 404. Unknown URLs do answer 404.

## 5. Loading, errors and not found

- `loading.tsx` only where a whole segment waits; otherwise `Suspense` around the screen with a skeleton that matches its layout (no layout shift).
- `error.tsx` per route group (`(app)`, `(focus)`) with a friendly state and "Reintentar"; `global-error.tsx` for the root.
- Invalid params → `notFound()`; unknown API resources (`404` code) → the screen's not-found state.

## 6. Session guards

| Layer | Does | Trust |
| --- | --- | --- |
| `proxy.ts` | Locale routing for public paths; no Better Auth cookie on a product path → `/sign-in`. It never redirects because there **is** a cookie, which may be old (D-85). Each new public or product path is added to its `matcher` | UX only — fast, not secure |
| Product layouts (server) | `SessionGate` in `(app)` and `GuestGate` in `(auth)`, inside `Suspense`, read the session through `serverApi` (`GET /api/me`): no session → `/sign-in`; signed in on an auth screen → `/map`; onboarding pending → `/onboarding`; onboarding done on `/onboarding` → `/map`; blocked → blocked state | Correct UX on first paint |
| API | Every route checks access, ownership, prerequisites and entitlements | **The real guard** |

Explore mode (placement pending) is data from `/api/me` shown as locks, never a redirect (D-08). Gated features follow [`feature-access.md`](feature-access.md).
