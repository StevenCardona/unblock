# TypeScript

TypeScript is strict everywhere, from the first commit. Turning strictness on later in a large codebase costs weeks; turning it on at the start costs nothing.

---

## 1. Compiler configuration

TypeScript 6.x until `typescript-eslint` supports 7 in a stable release (D-64). One `tsconfig.base.json` at the root; every app and package extends it and adds only what its runtime needs (`jsx`, `lib: ["dom"]`, Next.js plugin, paths).

| Flag | Value | Why |
| --- | --- | --- |
| `strict` | `true` | Null checks, strict function types, no implicit `any` |
| `noUncheckedIndexedAccess` | `true` | `rows[0]` and `map[key]` may be `undefined`; forces the check that prevents the most common runtime error |
| `exactOptionalPropertyTypes` | `true` | `{ a?: string }` does not accept `a: undefined`; matches how Zod and JSON treat missing fields |
| `noImplicitOverride` · `noImplicitReturns` · `noFallthroughCasesInSwitch` | `true` | Small mistakes caught at compile time |
| `noPropertyAccessFromIndexSignature` | `true` | `record['key']` for dynamic keys, `object.key` for known ones: the reader sees which is which |
| `useUnknownInCatchVariables` | `true` (in `strict`) | `catch (error)` is `unknown`; narrow before use |
| `verbatimModuleSyntax` · `isolatedModules` | `true` | `import type` is explicit; every file compiles alone (tsdown, Next.js, Vitest) |
| `module` / `moduleResolution` | `NodeNext` (api, packages) · `Bundler` (Next.js apps) | Correct ESM resolution for each runtime |
| `target` | `ES2023` or newer supported by the Node LTS | Native async, `Array.prototype.at`, `Object.hasOwn`; `ES2024` in the API |
| `noEmit` · `allowImportingTsExtensions` | `true` | The bundlers build, `tsc` only checks; packages are consumed as TypeScript source |
| `skipLibCheck` | `true` | Speed; library types are not our code |

`pnpm typecheck` runs `tsc --noEmit` in every workspace (Turborepo). It is a CI gate.

## 2. Type rules

- **No `any`.** Use `unknown` and narrow (Zod, type guards). ESLint `no-explicit-any` and the `no-unsafe-*` family are errors.
- **No `as` casts** except on data already validated or framework gaps, with a one-line comment. **No non-null `!`.** **No `@ts-ignore`;** `@ts-expect-error` only with a reason.
- `type` for shapes; `interface` only for adapter contracts (`AiAdapter`, later `PaymentProvider`).
- **No TypeScript `enum`.** String unions, usually inferred from a Zod enum in `packages/contracts` (`type Skill = z.infer<typeof skillSchema>`), so the API, the database enum and the frontends share one list.
- **Infer from the source of truth:** API types from `@unblock/contracts`, row types from the Drizzle table (`typeof attempts.$inferSelect`), capability types from their schemas. Never re-declare a shape by hand.
- **Exhaustive switches** over unions end with `assertNever(value)` (`shared/` helper in each app) so a new union member breaks the build where it is not handled.
- **Return types** are written on exported functions, use cases and repository methods (documentation and faster type checking); inferred elsewhere.
- **Readonly by default** for parameters that must not change (`readonly Stage[]`).
- **Named exports only.** Default exports only where a framework requires them (Next.js special files, config files).
- `async`/`await`, never `.then()` chains. No floating promises (`@typescript-eslint/no-floating-promises`); `void` only with a reason.

## 3. Imports

| From | How |
| --- | --- |
| A workspace package | By name and subpath: `@unblock/contracts/exercises/attempt`, `@unblock/db/schema/exercises/attempts` |
| Inside an app | `@/` alias from `src/`: `@/modules/map/components/WorldCard` |
| The same folder | Relative: `./StageResultStars`; with the `.ts` extension in api and packages (`./problem.ts`, required by `NodeNext`) |

Never `../../`. Packages declare their subpaths in `exports` of `package.json`; there is no root barrel.

## 4. Dates, numbers and money

- `Date` for instants (UTC). Learner days are `YYYY-MM-DD` strings computed with the profile's IANA timezone (`toUserLocalDate`). Calendar arithmetic uses `Temporal`, built into Node 26, inside the function: what comes in and out is a `Date` or a string. Never compute a "day" without the timezone.
- Scores are integers 0–100. XP and gems are integers. Money (future billing) is integer minor units with a currency code; never floats.
- Configurable KB numbers come from `app_settings`, never literals ([`../backend/data.md`](../backend/data.md) §6).
