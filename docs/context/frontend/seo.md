# Frontend — SEO guidelines

How every route of the web handles search engines and link previews. SEO is **progressive**: it is built with each screen, by the spec that builds the screen, following these guidelines, and recorded in [`seo-registry.md`](seo-registry.md). Product rule: KB 16 §8.

---

## 1. Principles

1. **Every route has SEO**, public or private: a title, a description where it applies, robots rules and a registry row. Private routes are `noindex` but still have good titles (tabs, history, shared links).
2. **One way to do it:** metadata only through `buildMetadata()`; structured data only through `JsonLd`; sitemap only from `publicRoutes.ts`. No hand-written `<head>` tags.
3. **Consistent across the app (horizontal):** the same title pattern, the same brand suffix, the same OG image style, the same canonical rules on every page.
4. **Consistent inside each page (vertical):** title ↔ H1 ↔ description ↔ content ↔ structured data say the same thing; one H1 per page; headings in order.
5. **Real HTML first:** public pages render their content on the server; nothing indexable depends on client JavaScript.
6. **Fast is SEO:** Core Web Vitals are part of the Definition of Done for public pages (§7).

## 2. What is indexable

| Area | Indexable | Why |
| --- | --- | --- |
| Public pages under `[locale]` (welcome, legal, future landing pages, future public glossary/concepts) | **Yes**, in es (`/…`) and en (`/en/…`) | The acquisition surface |
| Auth pages (`/sign-up`, `/sign-in`, …) | `/sign-up`: no (thin page, linked from welcome); all: `noindex, follow` | Avoid thin duplicates; welcome is the landing |
| Product pages (`/map`, `/study`, `/play/…`, `/profile/…`) | **No** (`noindex, nofollow` + not in the sitemap; behind login) | Personal content, never public |
| `/offline`, error pages | No | Not content |

The product root layout sets `robots: { index: false, follow: false }`; the public root layout sets indexable defaults. A page can only make itself stricter, never looser, except public pages.

## 3. Metadata

`shared/seo/buildMetadata.ts` is the only builder:

```ts
buildMetadata({
  locale,                          // public pages; product pages use the profile language
  titleKey, titleValues,           // message key → "<Page title> · <Brand>"
  descriptionKey,                  // 140–160 characters, unique per page
  path,                            // without locale prefix: '/', '/terms'
  indexable = true,                // false → robots noindex
  image,                           // optional; defaults to the route's opengraph-image
})
```

It produces: `title` (template `%s · <Brand>`, the home uses the brand line), `description`, `alternates.canonical` (absolute, from `NEXT_PUBLIC_SITE_URL`), `alternates.languages` (`es`, `en`, `x-default` → es) for public pages, `openGraph` and `twitter` cards, and `robots`.

| Rule | Value |
| --- | --- |
| Title length | ≤ 60 characters including the brand suffix |
| Description | 140–160 characters, a real sentence with the page's value; never duplicated |
| Canonical | Always absolute, lowercase, no trailing slash, no query params |
| Language | `<html lang>` = page locale; `hreflang` pairs on every public page (es ↔ en + `x-default`) |
| Copy | Titles and descriptions are message keys in `es.json` / `en.json`, written with the KB tone; never hard-coded |

## 4. Sitemap and robots

- `app/sitemap.ts` generates the sitemap from `shared/seo/publicRoutes.ts` (path, locales, `lastModified`, change frequency). Dynamic public content (future public glossary) adds a generated part; split sitemaps when a list passes ~10 000 URLs.
- `app/robots.ts`: allow public paths; disallow `/api/`, product paths and auth paths; link the sitemap(s). Production only allows crawling; any non-production host returns `Disallow: /`.
- A public route that is not in `publicRoutes.ts` is a bug (a test compares the registry list with the `[locale]` folder).

## 5. Open Graph images

`opengraph-image.tsx` per public route (generated with `next/og`, in the brand style from S06), one per locale. Size 1200×630, text readable at small size, no personal data. Product pages use the default brand image.

## 6. Structured data (JSON-LD)

- `shared/seo/JsonLd.tsx` renders `<script type="application/ld+json">` with `JSON.stringify(value).replace(/</g, '\\u003c')`. It is the **only** place in the codebase allowed to use `dangerouslySetInnerHTML` (ESLint disabled on that line with the reason; D-55).
- Types used: `Organization` + `WebSite` on the home; `FAQPage` only where a visible FAQ exists; `WebPage`/`BreadcrumbList` on nested public pages. Future public concepts or glossary: `DefinedTerm` / `Article` (decided by their spec).
- Structured data must match visible content (Google guideline); never markup for content that is not on the page.

## 7. Performance budgets (public pages)

| Metric (field, p75) | Target | Google "good" threshold |
| --- | --- | --- |
| LCP | ≤ 2.0 s | ≤ 2.5 s |
| INP | ≤ 150 ms | ≤ 200 ms |
| CLS | ≤ 0.05 | ≤ 0.1 |
| Lighthouse SEO / Accessibility | 100 / ≥ 95 | — |

How: server rendering, `next/font` (no layout shift), `next/image` with sizes, no client JS in public sections except small islands, heavy libraries off the public pages, images in AVIF/WebP. Checked with the `seo`, `core-web-vitals` and `next-performance` skills and Lighthouse on every spec that changes a public page.

## 8. Tests and checks

- Unit test per public page: `generateMetadata` returns the expected title, description, canonical and alternates for es and en.
- Registry test: every `[locale]` route is in `publicRoutes.ts` and vice versa; every product layout keeps `noindex`.
- Manual check per spec: view source on a public page shows the content, the meta tags and the JSON-LD; Rich Results Test for structured data before launch (S45).

## 9. When a spec touches a route

1. Add or update the route's row in [`seo-registry.md`](seo-registry.md).
2. Add the title/description keys in es and en.
3. Public route: add it to `publicRoutes.ts`, its OG image, structured data if it applies, metadata test.
4. Check vertical consistency (title ↔ H1 ↔ content) and the budgets of §7.
