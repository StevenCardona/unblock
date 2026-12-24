# Clean code

How a function, a component and a file read. Names: [`naming.md`](naming.md). Types: [`typescript.md`](typescript.md).

---

## 1. No one-liners that hide steps

Each step gets its own line and, when it produces a value, a variable with a clear name. The reader sees the flow without unpacking expressions.

```ts
// Not this
router.post('/attempts/:attemptId/submit', async (req, res) => res.status(202).json(await submitAttempt.execute(actor(req), { ...req.params, ...req.body })));

// This (inside defineRoute, backend/http.md)
async handler({ actor, params, body }) {
  const input = { attemptId: params.attemptId, answer: body.answer };
  const submittedAttempt = await submitAttempt.execute(actor, input);

  return { status: 202, body: submittedAttempt };
}
```

```tsx
// Not this
<Button onClick={() => save.mutate({ id, note }, { onSuccess: () => toast.success(t('saved')) })} />

// This
function handleSave() {
  save.mutate({ id, note }, { onSuccess: showSavedToast });
}

<Button onClick={handleSave} />
```

- **Braces always** (`if`, loops, arrow functions with more than one expression). ESLint `curly: all`.
- A call is not passed as the argument of another call when the inner one does real work: `toResult(await repository.find(…))` → two lines.
- Long calls break one argument per line; array chains with more than one step: one operator per line.
- **No nested ternaries.** No JSX condition with more than two operands: compute a named boolean first (`const canRetry = isProductionType && !hasRetried;`).
- **Early returns** instead of nested `if`s; guard clauses first, the happy path last.
- Lines up to ~120 characters (Prettier).

## 2. Functions and components

- **One thing per function.** Past ~30 lines, or when it needs a comment to separate parts, split it into well-named functions.
- **At most three positional parameters.** More → one object parameter with named fields.
- **No boolean flag parameters** that switch behaviour (`send(user, true)`): two functions or a named option (`{ urgent: true }`).
- **Pure where possible.** Business calculations are pure functions (backend `rules/`, frontend `utils/`) that receive every value as a parameter — no clock, settings or I/O inside — so they are trivial to test.
- **Components** ≤ ~150 lines of JSX + logic. Logic that is not rendering goes to a hook; repeated markup goes to a component.
- **No magic numbers or strings.** A KB number is a setting (backend) or comes from the API (frontend); a fixed technical value is a named constant next to its use.

## 3. Comments

- Explain **why**, never what the next line does. If a comment explains *what*, rename or split the code instead.
- Business rules cite their source: `// KB 04 §5 — promote at mastery ≥ 80 with ≥ 10 attempts`.
- JSDoc (one or two lines) on every exported use case, rule, non-obvious repository method, hook and util. Component props get JSDoc only when not obvious.
- **No commented-out code** (git keeps history). No `TODO` without a spec id: `// TODO(S23): …`.
- Moderate: most files have 0–3 comments. A file full of comments is a file that needs better names.

## 4. Errors

- **API:** expected failures throw `AppError` with a typed code ([`../backend/http.md`](../backend/http.md) §6). Never return `null` to mean "not allowed" or "not found".
- **Frontends:** branch on `ApiError.code`, show text from the messages files, never raw server text.
- **Never swallow an error.** Catch only to add meaning, retry, or show a state. An empty `catch` fails lint.
- **Fail fast at the edges:** env at startup, request input at the route, AI output at the gateway, URL params in the page. Inside, trust the types.

## 5. Abstraction that helps, nothing more

| Allowed | Not allowed |
| --- | --- |
| Interfaces where there are real second implementations: `AiAdapter`, later `PaymentProvider` | An interface per repository or use case "for testing" (tests pass fakes by structural typing: `Pick<AiGateway, 'run'>`) |
| One route helper (`defineRoute`) and one HTTP client per app | Wrappers around framework APIs "in case we switch" |
| Concrete repository classes | Generic `BaseRepository<T>`, unit-of-work, mediator, CQRS buses, event buses |
| Dependencies passed by hand (`AppDependencies`) | DI containers, decorators, service locators |
| A small duplication between two places | A shared abstraction for two cases that may diverge (rule of three: abstract on the third repetition) |

## 6. Files and folders

- **One public thing per file** (a use case, a component, a hook, a rule, a repository); file name = that thing. Exceptions: a `packages/contracts` file holds the schemas of one resource; a `packages/db` schema file holds one table and its enums; shadcn components keep their shape.
- **Small files:** guide ≤ ~200 lines; then split.
- **No catch-all files:** `types.ts`, `helpers.ts`, `utils.ts`, `common.ts`, `constants.ts` with unrelated things are not allowed.
- **Flat until it hurts:** up to ~8 files of one kind stay flat; then group by what belongs together (a composite component and its private parts share a folder named after it).
- **No folder for a single file** (exception: a use case folder with its test).
- **No barrel files** (`index.ts` that re-exports). Imports point to the real file: faster builds, clear dependencies, no circular-import traps.
