# Frontend — SEO registry

The living list of every route of `apps/web` and its SEO. **Every spec that adds, renames or removes a route, or changes what a page says, updates its row in the same PR** (Definition of Done). Guidelines: [`seo.md`](seo.md).

Columns: **Index** = indexable · **Locales** = URL locales (public) or `profile` (product) · **Title key / Description key** = message keys · **OG** = Open Graph image · **JSON-LD** = structured data types · **Sitemap** = listed, with priority · **Status** = `planned` → `built` → `audited` (after the S45 pass).

## Public routes (`[locale]`)

| Route | Index | Locales | Title key | Description key | OG | JSON-LD | Sitemap | Spec | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` · `/en` | yes | es, en | `marketing.welcome.metaTitle` | `marketing.welcome.metaDescription` | generated | `Organization`, `WebSite` | yes · 1.0 | S08 (base), S11 (final copy) | planned |
| `/terms` · `/en/terms` | yes | es, en | `marketing.legal.termsTitle` | `marketing.legal.termsDescription` | default | `WebPage` | yes · 0.3 | S11 | planned |
| `/privacy` · `/en/privacy` | yes | es, en | `marketing.legal.privacyTitle` | `marketing.legal.privacyDescription` | default | `WebPage` | yes · 0.3 | S11 | planned |

## Auth routes (`(product)/(auth)`)

| Route | Index | Locales | Title key | Spec | Status |
| --- | --- | --- | --- | --- | --- |
| `/sign-up` | no (follow) | profile/browser | `auth.signUp.metaTitle` | S11 | planned |
| `/sign-in` | no (follow) | profile/browser | `auth.signIn.metaTitle` | S11 | planned |
| `/sign-in/verify` | no | profile/browser | `auth.secondFactor.metaTitle` | S11 | planned |
| `/verify` | no | profile/browser | `auth.verifyEmail.metaTitle` | S11 | planned |
| `/forgot-password` | no | profile/browser | `auth.forgotPassword.metaTitle` | S11 | planned |

## Product routes (`(product)`, all `noindex, nofollow`, never in the sitemap)

| Route | Title key | Spec | Status |
| --- | --- | --- | --- |
| `/onboarding` | `onboarding.metaTitle` | S13 | planned |
| `/avatar` | `avatar.metaTitle` | S14 | planned |
| `/map` | `map.metaTitle` | S15 | planned |
| `/map/worlds/[worldKey]` | `map.world.metaTitle` (with world name) | S15, S23 | planned |
| `/placement` | `placement.metaTitle` | S21 | planned |
| `/play/stage/[stageId]` | `player.stage.metaTitle` (with stage name) | S23 | planned |
| `/play/review` | `player.review.metaTitle` | S25 | planned |
| `/store` | `store.metaTitle` | S29 | planned |
| `/study` | `study.metaTitle` | S30–S32 | planned |
| `/study/concepts` | `study.concepts.metaTitle` | S30 | planned |
| `/study/notes` | `study.notes.metaTitle` | S31 | planned |
| `/study/glossary` | `study.glossary.metaTitle` | S31 | planned |
| `/study/saved` | `study.saved.metaTitle` | S32 | planned |
| `/study/mistakes` | `study.mistakes.metaTitle` | S32 | planned |
| `/study/review` | `study.review.metaTitle` | S25, S32 | planned |
| `/study/concepts/[slug]` | `study.concept.metaTitle` (with concept title) | S30 | planned |
| `/profile` | `profile.metaTitle` | S35 | planned |
| `/profile/settings` | `settings.metaTitle` | S34–S36 | planned |
| `/profile/achievements` | `gamification.achievements.metaTitle` | S28 | planned |
| `/offline` | `common.offline.metaTitle` | S09 | planned |

## Candidates (phase 2, need the user's OK)

| Route | Idea | Why it matters for SEO |
| --- | --- | --- |
| `/glossary/[term]` · `/en/glossary/[term]` | Public pages of approved glossary terms (work English for tech) | Long-tail searches ("what does blocker mean in a daily") |
| `/concepts/[slug]` | Public summary of approved concepts | Educational search traffic, links |
| `/english-for/[role]` | Landing per role (QA, developers, PMs…) | High-intent searches ("inglés para QA") |
