# Frontend — architecture

How `apps/web` is organised: folders, modules, module anatomy and import rules. Routes: [`routing-and-rendering.md`](routing-and-rendering.md). Data: [`data-and-state.md`](data-and-state.md). Admin differences: [`admin.md`](admin.md).

---

## 1. `apps/web` structure

```text
apps/web/
  next.config.ts               rewrites /api/* → API_URL; transpilePackages @unblock/contracts; typedRoutes; cacheComponents
  messages/es.json  en.json    all visible text, top-level key per module
  public/                      icons, illustrations, rive/*.riv, sw.js (service worker, pwa.md)
  e2e/                         Playwright flows
  src/
    env.ts                     env validated with Zod (server / client parts)
    proxy.ts                   locale routing for public pages + optimistic session redirects (UX only)
    app/                       ROUTES ONLY (routing-and-rendering.md)
    modules/                   one folder per product area (§2)
    shared/                    used by 2+ modules; never imports a module
      api/                     httpClient.ts · serverApi.ts · publicServerApi.ts · ApiError.ts · getQueryClient.ts
      seo/                     buildMetadata.ts · JsonLd.tsx · publicRoutes.ts · siteConfig.ts
      audio/                   useRecorder.ts · useAudioPlayback.ts · checkMicrophone.ts · AudioPlayer.tsx · RecordButton/
      components/              EmptyState · ErrorState · LoadingState · PageHeader · ConfirmDialog · SkillBadge · SublevelLabel …
      layout/                  AppShell/ (TopBar with nav, BottomNav) · FocusShell/ · PublicShell/
      hooks/                   useMediaQuery · usePageVisibility · useApiErrorMessage · usePrefersReducedMotion
      utils/                   formatSublevel · formatLocalDate · assertNever …  (one purpose per file)
      constants/               routes.ts (route builders) · queryDefaults.ts
    components/ui/             shadcn generated components (themed with tokens)
    providers/                 AppProviders.tsx: React Query, next-intl client, nuqs, MotionConfig, toasts, PostHog
    lib/                       third-party setup: cn(), authClient.ts (Better Auth), posthog.ts, sentry
    testing/                   helpers of the component tests: renderScreen.tsx
    i18n/                      routing.ts (locales, public prefix rule) · request.ts (locale per request)
```

## 2. Modules

| Module | Owns | Main screens | Spec |
| --- | --- | --- | --- |
| `marketing` | Public pages: welcome and future landing pages, legal pages | Server sections: `Welcome*`, `LegalPage` | S08, S11 |
| `auth` | Sign-up, sign-in, second factor, email verification, password reset, sign-out, user menu, `SessionGate`, `GuestGate` | `SignInScreen`, `SignUpScreen`, `VerifyEmailScreen`, `SecondFactorScreen`, `ForgotPasswordScreen` | S11 |
| `profile` | `useMe` (who am I, journey state), profile, skill radar, stats | `ProfileScreen` | S10, S35 |
| `onboarding` | The question wizard (KB 03), answer cards per question type, resume | `OnboardingScreen` | S13 |
| `avatar` | Avatar builder, `AvatarFigure` renderer, inventory equip | `AvatarScreen` | S14 |
| `map` | 2D map with seasons, worlds and path, world page, guide messages, explore-mode locks | `MapScreen`, `WorldScreen` | S15, S23 |
| `player` | Stage, review and placement players, exercise views, feedback, stage results | `StagePlayerScreen`, `ReviewPlayerScreen` | S19, S20, S23, S25 |
| `placement` | Placement intro, audio/mic check, sections, results radar | `PlacementScreen` | S21 |
| `plan` | Today's plan card, review count | — (components used by `map` and `study`) | S24 |
| `gamification` | Top-bar stats, quests, celebrations, achievements, gems tutorial | `AchievementsScreen` | S27, S28 |
| `store` | Store items, streak freeze and repair | `StoreScreen` | S29 |
| `study` | For you, concepts, notes, glossary, saved, mistakes (split by feature) | `StudyScreen`, `ConceptScreen` | S30–S32 |
| `settings` | Account, goals, reminder, language, notifications, security, privacy, vacation, reduced motion | `SettingsScreen` | S34–S36 |
| `notifications` | Push permission flow, subscription, iPhone install guide | — (flows used by onboarding and settings) | S34 |
| `entitlements` | `useEntitlements`, `FeatureGate`, locked states | — ([`feature-access.md`](feature-access.md)) | S20 |
| `analytics` | App-session heartbeat, typed product events (KB 10 §6) | — | S37 |

## 3. Inside a module

```text
modules/player/
  README.md                          only for a non-obvious flow (the player is one)
  screens/                           one client entry per route, composed by the page
    StagePlayerScreen.tsx
  components/                        presentational: props in, events out
    ExerciseFeedback/                composite → folder named after the main component
      ExerciseFeedback.tsx
      CorrectionList.tsx
    StageProgressBar.tsx             standalone → flat
  hooks/                             one hook per file
    playerQueryKeys.ts
    stageSessionQueryOptions.ts      queryOptions shared by the server prefetch and the client hook
    useStageSession.ts
    useSubmitAttempt.ts
  apis/                              endpoint functions, typed with contract types
    stageSessionsApi.ts
  stores/                            Zustand stores (only those of data-and-state.md §6)
    playerStore.ts
  schemas/  constants/  utils/  models/
```

| Folder | Contains | Never contains |
| --- | --- | --- |
| `screens/` | Call hooks, choose the state (loading, empty, error, ready), compose components | API calls, formatting logic, zod |
| `components/` | Props in, events out; local UI state; server components when they need no interactivity | Data fetching, API calls |
| `hooks/` | One React Query hook or one piece of screen logic per file; `queryOptions` and query keys | JSX |
| `apis/` | Plain async functions that receive an HTTP client and return contract types | React, state |
| `stores/` | Zustand store of a client-only flow | Server data |
| `schemas/` · `constants/` · `utils/` · `models/` | Form schemas not in the contract · fixed values · pure functions · UI-only types | Logic in constants; React in utils; API types (they come from contracts) |

Only the folders a module needs exist. **Grow by feature:** a module past ~25 files splits into feature folders with the same inside (`modules/study/concepts/`, `modules/study/glossary/`) and keeps module-wide pieces at its root.

## 4. Import rules

| From | May import | Never imports |
| --- | --- | --- |
| `app/` (pages, layouts), `proxy.ts` | modules' `screens/`, `hooks/` (query options for prefetch), `components/` (server components); `shared/`, `providers/`, `components/ui/`, `lib/`, `i18n/` | `apis/`, `stores/` directly |
| A module | its own files; **another module's `components/`, `hooks/` and `models/`** (its public face); `shared/`, `components/ui/`, `lib/` | another module's `apis/`, `stores/`, `utils/`, `schemas/`, `constants/`, `screens/` |
| `shared/` | `components/ui/`, `lib/`, `i18n/`, `env.ts`, `@unblock/contracts` | any module |
| `components/ui/` | `lib/` | everything else |

- Cross-module composition happens in screens and pages: `MapScreen` renders `TodayPlanCard` (plan) and `AvatarFigure` (avatar).
- Shared layout takes **slots** instead of importing modules: the `(app)` layout passes `<StatsBar />` (gamification) into `AppShell`'s top bar.
- Something needed by two modules beyond their public face moves to `shared/`.
- `@/` alias, real file paths, no barrels. Enforced by ESLint boundaries ([`../engineering/code-quality.md`](../engineering/code-quality.md) §3).

## 5. Server and client boundary

- Files are server components unless they start with `'use client'`. Mark the **smallest** interactive leaf as client, not whole screens when avoidable; screens of interactive product areas (player, map, forms) are client.
- Server-only code (`serverApi.ts`, session reading) imports `server-only` so it can never reach the browser bundle.
- Props passed from server to client are serialisable (no functions, no class instances).
- Heavy client libraries (Rive, the map canvas, charts) load with `next/dynamic` so the first screen stays light.
