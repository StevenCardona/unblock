# Backend — HTTP layer (Express 5)

How a request enters, is checked, reaches one use case and leaves. Layers: [`architecture.md`](architecture.md). Access levels: [`api-access.md`](api-access.md).

---

## 1. Express 5 facts we rely on

- A route handler or middleware that returns a **rejected promise** is forwarded to the error handler automatically: no `try/catch`, no `express-async-handler`.
- Path syntax: named wildcards (`/api/auth/*splat`), no regex characters in strings.
- `req.query` is a read-only getter: validated input is never written back onto `req`; `defineRoute` passes it to the handler as typed arguments (§3).
- `express.json()` is built in; `body-parser` is not installed.

## 2. `buildApp()` — middleware order

The order is part of the security model; `app.ts` follows it exactly.

| # | Middleware | Why here |
| --- | --- | --- |
| 1 | `app.disable('x-powered-by')`, `app.set('trust proxy', env.TRUST_PROXY_HOPS)` | No framework fingerprint; real client IP for rate limits behind the host's proxy |
| 2 | `requestId` (header `x-request-id` when it is a UUID, else `randomUUID()`) + `pino-http` | Every log line of a request carries its id |
| 3 | `helmet()` (framing denied), then `503` while the server drains (§10) | Security headers on every response, errors included |
| 4 | `GET /health` (declared with `defineRoute`, no rate limit; 503 when the database does not answer) | Before auth and limits: the host's checks must always reach it |
| 5 | `express.json({ limit: '256kb' })` | JSON body; audio never goes through the API |
| 6 | Rate limit `default` policy on `/api`, per IP | Floor for every route, before the session is known; stricter policies per route (§8) |
| 7 | `createAuthRouter()`: the reachable endpoints of Better Auth | It accepts the parsed body, so the size limit and the per-email limit apply to it ([`auth.md`](auth.md) §1) |
| 8 | Module routers (`/api/…` and `/api/admin/…`) | The business |
| 9 | `/docs` + `/openapi.json` (development only) | Scalar UI from the generated document (§7); `/docs` alone gets a relaxed CSP because Scalar loads its script from a CDN; Scalar's telemetry, AI agent and sharing tools are off |
| 10 | `notFoundHandler` → `404 route.not_found` | Unknown paths answer with the problem shape |
| 11 | `errorHandler` (4 arguments, last) | One place turns every error into a problem response (§6) |

No CORS middleware: web and admin call the API on their own origin through Next.js rewrites ([`../frontend/data-and-state.md`](../frontend/data-and-state.md) §1). No `cookie-parser`: Better Auth reads its cookies from the headers.

## 3. `defineRoute` — one declaration per endpoint

Express has no built-in validation, typing or OpenAPI. Without a helper every route would repeat: parse params, query and body; resolve the session; check the role; apply a limit; register the OpenAPI path; validate the response. `shared/http/define-route.ts` does those steps from one declaration (~100 lines, D-45). It is the only HTTP abstraction in the API.

```ts
// modules/exercises/exercises.routes.ts
export function createExercisesRouter(dependencies: AppDependencies): Router {
  const router = Router();
  const submitAttempt = new SubmitAttemptUseCase(dependencies);

  defineRoute(router, {
    method: 'post',
    path: '/api/attempts/:attemptId/submit',
    summary: 'Submit the answer of an attempt and queue its grading',
    tags: ['exercises'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.writes,
    request: { params: attemptParamsSchema, body: submitAttemptBodySchema },
    responses: { 202: submittedAttemptSchema },
    async handler({ actor, params, body }) {
      const input = { attemptId: params.attemptId, answer: body.answer };
      const submittedAttempt = await submitAttempt.execute(actor, input);

      return { status: 202, body: submittedAttempt };
    },
  });

  return router;
}
```

What `defineRoute` does, in order:

1. Registers the full path (`:attemptId` becomes `{attemptId}`), method, schemas, summary and tags in the OpenAPI registry.
2. Resolves the **access** level ([`api-access.md`](api-access.md) §2): `public` → no actor; `session()` → `actor = { userId, role, sessionId }` or `401`; `admin(roles)` reads the cookie of the panel → `401` without it, `403` without the authenticator app or with another role ([`auth.md`](auth.md) §4). `access` is required: a route without it does not compile.
3. Applies the route's rate-limit policy, counted per user when there is one (D-69).
4. Parses `params`, `query` and `body` with their schemas → `400 request.invalid` with field paths.
5. Calls `handler` with typed `{ actor, params, query, body, requestId }`. The handler never touches `req`/`res`.
   A literal string in a response is typed through a variable of the contract type (`const health: Health = …`): TypeScript widens it inside the returned object.
6. Parses the returned body with the response schema of that status (unknown fields stripped, so internal columns never leak) and sends it. `204` sends no body.

Not in `defineRoute`: business rules, prerequisites, entitlements (use cases), and anything route-specific.

## 4. Routers and mounting

- Each module exports `create<Module>Router(dependencies)` and, if it has admin endpoints, `create<Module>AdminRouter(dependencies)`.
- `app.ts` mounts them without a prefix: `app.use(createExercisesRouter(dependencies))`. Every route declares its full path (`/api/…`, `/api/admin/…`), so OpenAPI shows the real one and a path is found with one search (D-69).
- Use cases are created once per router (they hold no request state).

## 5. Validation rules

- Every input is a Zod schema from `packages/contracts`; field limits (lengths, ranges, enums) live there only, and the frontends reuse them in forms.
- Strings are trimmed and length-capped in the schema; free texts have a max length; arrays a max size.
- IDs are UUID strings validated as such: a malformed id is `400`, an id of another user is `404`.
- Query params arrive as strings: schemas coerce explicitly (`z.coerce.number().int().min(1)`).

## 6. Errors — one problem shape

- Expected failures throw `AppError` built by a helper: `notFound(code)`, `forbidden(code)`, `conflict(code)`, `validationFailed(code, fields)`, `prerequisiteMissing(code)`, `entitlementRequired(feature)`, `quotaExceeded(feature, renewsAt)`. The code type is the union of every module's `errors.ts` in `packages/contracts`, so a typo does not compile (D-33).
- `errorHandler` turns every error into the shape of `packages/contracts/src/common/problem.ts`:

```json
{ "status": 409, "code": "attempt.already_submitted", "requestId": "…" }
{ "status": 400, "code": "request.invalid", "fields": [{ "path": "answer", "code": "too_big" }], "requestId": "…" }
{ "status": 403, "code": "entitlement.required", "meta": { "feature": "level_exam" }, "requestId": "…" }
```

- The API sends codes, never display text; the frontends translate (es/en). Unknown errors → `500 server.unexpected`, logged with the request id and sent to Sentry; no stack, SQL or framework detail in the response.
- Global codes: `request.invalid` (400), `auth.unauthenticated` (401), `auth.forbidden` (403), `account.blocked` (403), `route.not_found` (404), `request.too_large` (413), `request.rate_limited` (429 + `Retry-After`), `server.unexpected` (500), `server.unavailable` (503, during shutdown or from `/health` without a database).
- A resource of another user → `404` with the resource's `not_found` code, never `403`.

## 7. OpenAPI and Scalar

- `openapi.ts` holds the registry (`OpenAPIRegistry` from `@asteasolutions/zod-to-openapi`, Zod 4 `.meta()` for descriptions and examples). `defineRoute` registers every route; `generateOpenApiDocument()` builds the 3.1 document.
- Development: `GET /openapi.json` and the Scalar UI at `http://localhost:5446/docs`. Production: not served.
- This is **the API reference**: there is no hand-written endpoint list to keep in sync (lesson from the sister projects). Frontends read the shapes from `packages/contracts`.

## 8. Rate limits

Policies in `shared/http/rate-limit-policies.ts`; the maximum comes from `app_settings` and the window stays in code (D-71, [`../security.md`](../security.md) §2): `auth`, `ai`, `uploads`, `writes`, `reads`, `admin`, `default`. Key: IP for `default`; for the rest, user id when there is a session, else IP (+ email for auth). Memory store while there is one API instance; a shared store (Postgres or Redis) if the host runs several — decided in S47 (D-59).

## 9. API conventions

- Base path `/api`; admin under `/api/admin`; JSON in camelCase; enums as strings; ids are UUID v7.
- Instants ISO 8601 UTC; learner days `YYYY-MM-DD` (the profile's timezone).
- Resources kebab-case plural; at most one level of nesting; the acting user's own things under `/api/me/...`; actions as `POST /api/<resource>/:id/<action>`.
- `GET` reads · `POST` creates or runs an action · `PUT` idempotent replace · `PATCH` partial update · `DELETE` removes.
- Status: `200`, `201` created, `202` queued, `204` no content.
- Lists: `?page=1&pageSize=20` → `{ items, page, pageSize, total }` unless a spec says otherwise.
- Breaking a contract that a released frontend uses needs a new field or route first, removal later (web and API deploy separately).

## 10. Startup and graceful shutdown

- `main.ts`: parse env (exit naming the invalid key) → init Sentry (from S47) → create dependencies → `buildApp()` → `listen`.
- On `SIGTERM`/`SIGINT`: stop accepting connections, answer new requests on connections already open with `503 server.unavailable`, let in-flight requests finish (timeout ~10 s), close the database pool, flush Sentry, exit. The worker stops pg-boss gracefully (`stop({ graceful: true })`) the same way.
