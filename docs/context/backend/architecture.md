# Backend — architecture

Layers, folders and the shape of the main building blocks. Overview and stack: [`README.md`](README.md). HTTP details: [`http.md`](http.md). Data: [`data.md`](data.md).

---

## 1. Layers

```text
 HTTP            *.routes.ts · *.admin-routes.ts · jobs/*.job.ts      (+ shared/http)
   │   declare access + schemas (defineRoute) → call ONE use case → return status + body
   ▼
 Application     use-cases/<name>/<name>.use-case.ts
   │   orchestrates one action · owns the transaction · checks prerequisites and entitlements
   ├──────────────► Domain        rules/*.ts          pure functions, no I/O, unit-tested
   ├──────────────► Data          repositories/*.ts   Drizzle queries, filtered by user
   └──────────────► Services      AppDependencies     ai, storage, jobQueue, settings, entitlements, clock, email, push, logger
                                     │
 Infrastructure  ai/ · infrastructure/   the only code that knows external SDKs
```

| Layer | May import | Never imports |
| --- | --- | --- |
| HTTP (routes, admin routes, job handlers) | its module's use cases, `@unblock/contracts`, `shared/http`, `shared/errors` | repositories, `@unblock/db`, `ai/`, `infrastructure/`, `express` types outside `shared/http` |
| Application (use cases) | its repositories, rules and mappers; other modules' **use cases** and **repositories (read only)**; `AppDependencies` services; `shared/` | `express`, request or response objects |
| Domain (rules) | other rules, contract types | anything with I/O: database, settings, clock, AI (values arrive as parameters) |
| Data (repositories) | `@unblock/db` (schema, client types), `drizzle-orm` | business decisions, `AppError`, other repositories |
| Infrastructure (`ai/`, `infrastructure/`) | external SDKs, `env` | `modules/` |

`modules/auth/` has one more layer, its Better Auth setup (`auth.ts`, hooks, service), which may import use cases, repositories and the database because the library runs our rules from its hooks ([`auth.md`](auth.md) §1).

`modules/entitlements/entitlements.service.ts` is a service of `AppDependencies` that lives in its module: it may import its rules and repositories, and use cases reach it through `dependencies.entitlements`.

ESLint boundaries enforce the table ([`../engineering/code-quality.md`](../engineering/code-quality.md) §3).

**Cross-module rule:** a use case **writes** another module's tables only by calling that module's use case (passing the transaction), so its rules always run. Example: `CompleteStageUseCase` (progress) calls `AwardXpUseCase` (gamification), which updates the XP ledger, daily goal, quests and streak. Reading another module's repository is allowed (no rules run on reads).

Why layers and not "fat routes" or full Clean Architecture: routes with logic become untestable and duplicated across learner/admin/job entry points; full Clean Architecture (ports for every repository, entities mapped twice) doubles the files with no second implementation to justify it. Use cases + concrete repositories + pure rules is the smallest structure that keeps rules testable and entry points thin (D-32).

## 2. `apps/api` folder structure

```text
apps/api/
  package.json  tsconfig.json  tsdown.config.ts  vitest.config.ts  .env.example
  src/
    main.ts                     HTTP process: env → Sentry (from S47) → dependencies → buildApp() → listen(:5446) → graceful shutdown
    worker.ts                   Worker process: env → Sentry (from S47) → dependencies → pg-boss → register jobs and crons
    app.ts                      buildApp(dependencies): middleware in order (http.md §2), module routers, error handler
    dependencies.ts             AppDependencies type + createAppDependencies(env)
    env.ts                      process.env validated with Zod → typed `env` (invalid → exit naming the key, never its value)
    jobs.ts                     list of every job definition the worker registers
    health.routes.ts            GET /health
    openapi.ts                  OpenAPI registry + generateOpenApiDocument() (http.md §7)
    modules/<module>/           one folder per business context (modules.md)
    ai/                         AI Gateway (../ai/gateway.md)
    infrastructure/
      storage/object-storage.ts     R2: presign PUT/GET, head, delete
      email/                        email-sender.ts (Resend; console transport in development) · email texts and rendering
      push/push-sender.ts           web-push with VAPID keys
      queue/job-queue.ts            pg-boss: start, send, work, schedule — typed by JobDefinition
    shared/
      http/                     define-route.ts · access.ts · resolve-actor.ts · error-handler.ts · not-found-handler.ts
                                rate-limit-policies.ts · request-id.ts · request-logger.ts · graceful-shutdown.ts
                                assert-database-reachable.ts
      logger.ts                 pino with redaction
      serialize-error.ts        errors in logs, without the values of a failed query
      define-job.ts             JobDefinition + defineJob (jobs.md §2)
      errors/app-error.ts       AppError + notFound() forbidden() conflict() validationFailed() entitlementRequired() quotaExceeded() prerequisiteMissing()
      settings/                 settings.service.ts · setting-definitions.ts
      time/                     clock.ts · to-user-local-date.ts
      assert-never.ts
    testing/                    test helpers only (excluded from the build)
      create-route-test-app.ts  an app with only the given routes, to test the HTTP layer
      create-test-database.ts   copy of the migrated PGlite that prepare-test-database.ts creates once per run
      create-test-dependencies.ts   real database, fakes for AI, storage, queue, email, push; fixed clock
      create-test-session.ts    a browser with a session for route tests (auth.md §6)
      fake-email-sender.ts      keeps the emails so a test can read their codes
      test-env.ts               environment for buildApp in tests
```

## 3. Inside a module

```text
modules/exercises/
  README.md                         only for a non-obvious flow (here: generation and grading pipeline)
  exercises.routes.ts               learner routes → an Express Router
  exercises.admin-routes.ts         admin routes of the same context, mounted under /api/admin
  exercises.routes.test.ts          access, validation, foreign id → 404, happy path
  repositories/                     one file per aggregate; a module with one aggregate has <module>.repository.ts
    attempts.repository.ts
    exercises.repository.ts
  use-cases/
    submit-attempt/
      submit-attempt.use-case.ts
      submit-attempt.use-case.test.ts
  rules/                            pure, one rule per file, test next to it
    calculate-dictation-score.ts
    calculate-dictation-score.test.ts
  mappers/                          row → contract response, when used by 2+ use cases
    to-attempt-result.ts
  jobs/
    exercise-grade.job.ts
```

Only the folders a module needs exist. **Grow by feature:** past ~15 use cases, a module splits into feature folders with the same inside (`modules/study/concepts/`, `modules/study/glossary/`); the module's routes file mounts the features' routers.

## 4. Dependencies

`createAppDependencies(env)` builds every shared service once; `main.ts`, `worker.ts` and tests (with fakes) all use the same type.

```ts
// dependencies.ts
export type AppDependencies = {
  database: Database;
  clock: Clock;
  settings: SettingsService;
  entitlements: EntitlementsService;
  ai: AiGateway;
  storage: ObjectStorage;
  jobQueue: JobQueue;
  emailSender: EmailSender;
  auth: AuthService;
  pushSender: PushSender;
  logger: Logger;
};
```

A use case asks only for what it uses (`Pick<AppDependencies, 'database' | 'clock'>`), so its test builds only those.

## 5. Use case shape

A class with one `execute`; receives the acting user; owns the transaction; creates the repositories it needs with the executor.

```ts
// modules/exercises/use-cases/submit-attempt/submit-attempt.use-case.ts
/** Stores the learner's answer and queues its grading (KB 05 §3). */
export class SubmitAttemptUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database' | 'clock' | 'jobQueue'>) {}

  async execute(actor: Actor, input: SubmitAttemptInput): Promise<SubmittedAttempt> {
    return this.dependencies.database.transaction(async (tx) => {
      const attemptsRepository = new AttemptsRepository(tx);
      const attempt = await attemptsRepository.findForUser(actor.userId, input.attemptId);

      if (!attempt) {
        throw notFound('attempt.not_found');
      }
      if (attempt.submittedAt) {
        throw conflict('attempt.already_submitted');
      }

      const submittedAt = this.dependencies.clock.now();
      await attemptsRepository.saveAnswer(attempt.id, input.answer, submittedAt);
      await this.dependencies.jobQueue.send(exerciseGradeJob, { attemptId: attempt.id }, tx);

      return { attemptId: attempt.id, gradingStatus: 'pending' };
    });
  }
}
```

- A read-only use case uses `new XRepository(this.dependencies.database)` and opens no transaction. **One transaction per use case that writes.**
- A use case that another use case calls inside its transaction takes `tx` as an optional last parameter and does not open its own.
- Use cases return contract types; row → response mapping happens in the use case or in `mappers/`.
- Configurable numbers are read through `settings` here and passed to rules as parameters.
- Domain prerequisites (onboarding done, placement done, stage unlocked) and entitlements are checked here ([`api-access.md`](api-access.md) §3).
- Paging, filtering and sorting happen in SQL, never in memory.

## 6. Repository shape

A concrete class over an executor (database or transaction); every user-owned query takes the `userId`.

```ts
// modules/exercises/repositories/attempts.repository.ts
export class AttemptsRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  /** The attempt only if it belongs to the user; otherwise undefined (→ 404 in the use case). */
  async findForUser(userId: string, attemptId: string): Promise<Attempt | undefined> {
    const rows = await this.executor
      .select()
      .from(attempts)
      .where(and(eq(attempts.id, attemptId), eq(attempts.userId, userId)))
      .limit(1);

    return rows[0];
  }
}
```

Repositories return rows or small projections, never contract types, and never throw `AppError` (the use case decides what "not found" means).
