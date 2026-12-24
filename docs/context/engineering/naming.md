# Naming

A name says what the thing is without reading its code. All identifiers in English.

---

## 1. Domain words

Domain words come **only** from the glossary: [`../knowledge-base/glosario.md`](../knowledge-base/glosario.md) — `stage` (never `step` or `lesson`), `world`, `sublevel`, `mastery`, `attempt`, `srsItem`, `worldGuide`, `dailyPlan`… A new domain word is added to the glossary before it is used in code. The same concept has the same name in the table, the contract, the use case, the hook, the component and the message key.

## 2. Banned or suspicious names

| Do not use | Why | Use instead |
| --- | --- | --- |
| `data`, `info`, `item`, `obj`, `value` (alone), `stuff`, `temp`, `tmp`, `payload` (outside jobs) | Says nothing | `attempt`, `dailyPlan`, `gradedScores` |
| `manager`, `helper`, `util`, `handler`, `processor`, `service` as a vague suffix | Hides what it does | Name the action: `calculateMastery`, `PromptRenderer` |
| `db`, `x`, `e`, `res`, `req`, `cb`, `ctx`, `idx` | Abbreviations | `database`, `error`, `response`, `request`, `index` |
| `result2`, `newData`, `finalList`, `listCopy` | Versions instead of meaning | `gradedAttempt`, `dueSrsItems` |

Allowed short forms: `id`, `url`, `ai`, `xp`, `tx` (database transaction), `api`, `seo`, framework names (`onClick`, `params`, `req`/`res` **only** inside Express middleware signatures).

## 3. Shape of names

| Thing | Shape | Example |
| --- | --- | --- |
| Types, classes, components | PascalCase noun | `DailyPlan`, `StagePlayer`, `AttemptsRepository` |
| Use cases | verb + noun + `UseCase` | `SubmitAttemptUseCase` |
| Functions | verb first | `calculateMastery`, `formatSublevel`, `buildMetadata` |
| Booleans | `is` / `has` / `can` / `should` | `isExploreMode`, `hasPendingPlacement` |
| Collections / maps | plural / `xById` | `stages`, `worldById` |
| React hooks | `use` + what they give | `useDailyPlan`, `useSubmitAttempt` |
| Event handlers / props | `handle` + event / `on` + event | `handleSubmit` / `onSubmit` |
| Constants | camelCase (UPPER_CASE only for env keys) | `maxAudioBytes` |
| Zod schemas / inferred types | camelCase + `Schema` / PascalCase | `submitAttemptBodySchema` → `SubmitAttemptBody` |
| Query keys | `<module>QueryKeys.<thing>()` | `planQueryKeys.today()` |
| Database tables / columns | snake_case, tables plural | `user_stage_progress.best_score` |
| API paths | kebab-case plural nouns | `/api/saved-items/:savedItemId` |
| Web routes | English, kebab-case | `/map/worlds/[worldKey]`, `/forgot-password` |
| Error codes | `context.reason` snake_case | `attempt.already_submitted` |
| AI capabilities | `noun.verb` | `answer.evaluate` |
| Jobs | `context.action` kebab | `exercise.grade`, `plan.generate-daily` |
| Settings keys | `group.key` snake_case | `progression.stage_pass_score` |
| Entitlement features | snake_case | `speaking_minutes` |
| Message keys | `<module>.<screenOrComponent>.<text>` camelCase | `map.todayPlan.title` |
| Product events | `object_action` snake_case | `stage_completed` |
| Env variables | UPPER_SNAKE; `NEXT_PUBLIC_` only for public values | `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL` |

## 4. File names

| Where | Convention | Example |
| --- | --- | --- |
| `apps/api`, `packages/*` | kebab-case + role suffix | `submit-attempt.use-case.ts`, `attempts.repository.ts`, `exercises.routes.ts`, `exercises.admin-routes.ts`, `exercise-grade.job.ts`, `answer-evaluate.capability.ts`, `gemini.adapter.ts`, `calculate-mastery.ts` (rules have no suffix) |
| `apps/web`, `apps/admin` components and screens | PascalCase = component name | `TodayPlanCard.tsx`, `MapScreen.tsx` |
| `apps/web`, `apps/admin` everything else | camelCase = main export | `useDailyPlan.ts`, `planApi.ts`, `formatSublevel.ts`, `playerStore.ts` |
| Tests | same name + `.test` | `calculate-mastery.test.ts`, `formatSublevel.test.ts` |
| Playwright | kebab-case + `.spec.ts` | `e2e/sign-up-to-map.spec.ts` |
| Next.js special files | framework names | `page.tsx`, `layout.tsx`, `error.tsx`, `loading.tsx`, `sitemap.ts`, `opengraph-image.tsx` |
| Docs | kebab-case `.md`; KB files keep their numbered Spanish names | `api-access.md` |

Why the suffix in the backend: in a tree of hundreds of files, `submit-attempt.use-case.ts` tells the layer at a glance and lets ESLint boundaries match layers by file pattern. Why PascalCase/camelCase in the frontends: the React and Next.js ecosystem convention, and the file name equals the export.

## 5. Folders

kebab-case everywhere (`use-cases/`, `exercise-views/`, `golden-set/`), except Next.js route segments (which are URL paths) and component folders in the frontends (PascalCase, named after their main component: `ExerciseFeedback/`).
