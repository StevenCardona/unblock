# Backend — integrations, logging and configuration

The code that talks to the outside world lives in `src/infrastructure/` (and `src/ai/adapters/` for AI). Modules use it only through `AppDependencies`.

---

## 1. Storage (Cloudflare R2)

- Private bucket per environment. Keys: `audio/{userId}/{attemptId}.{ext}`, `tts/{hash}.mp3`, `avatars/{userId}/…`, `exports/{userId}/{requestId}.zip`.
- **Upload:** the API returns a presigned `PUT` (5 min, exact content type, max 2 MB) → the browser uploads directly → the client confirms → the API checks size and magic bytes (WebM/Ogg/MP4 audio) before grading (KB 05 §5).
- **Download:** presigned `GET` (5 min) only for the owner, or for support with a logged reason (KB 11 §1).
- `ObjectStorage` methods: `presignUpload`, `presignDownload`, `head`, `readFirstBytes`, `delete`. Tests use an in-memory fake.

## 2. Email

- `EmailSender.send({ to, locale, content: { template, variables } })`. The copy of every email, es and en, is in `infrastructure/email/email-texts.ts`; `render-email.ts` builds text and HTML.
- Transports: `console` (development: prints the email, including its codes, in the terminal of the API) and `resend` (production, or locally to test real delivery). The API refuses `console` in production.
- Sender domain authentication (SPF, DKIM, DMARC) is a production task in S47 ([`../project/saas-readiness.md`](../project/saas-readiness.md)).

## 3. Web push

- `PushSender.send(subscription, notification)` with `web-push` and VAPID keys. Expired subscriptions (`404`/`410`) are deleted.
- The VAPID public key is public by design (the web needs it to subscribe); the private key only in the API env.

## 4. Logging

- `pino` with `pino-http`: JSON logs, one line per request with request id, method, route pattern, status and duration.
- **Redaction** removes cookies, authorization headers, request bodies and any field named like a secret. Never log emails, names, birth dates, free texts, transcripts or audio keys (AGENTS.md §7); log ids instead. A failed query is logged with its text and Postgres codes, never its values (`shared/serialize-error.ts`).
- Levels: `error` (needs action), `warn` (unexpected but handled), `info` (lifecycle: start, stop, job done), `debug` (local only).
- `no-console` is an ESLint error in the API: everything goes through the logger.

## 5. Errors and monitoring

- `@sentry/node` (from S47, D-68) initialised right after the env in `main.ts` and `worker.ts`; events carry only the user id; `beforeSend` scrubs personal data.
- `GET /health` checks the database (and returns build version); used locally and by the host.
- AI cost, latency and errors are measured in `ai_calls` ([`../ai/gateway.md`](../ai/gateway.md) §7).

## 6. Configuration and credentials

Each project owns its credentials; nothing is shared through a root `.env` (D-47).

| File | Read by | Keys (names fixed in the spec that adds them) |
| --- | --- | --- |
| `apps/api/.env` | api, worker | `NODE_ENV` · `API_PORT` · `TRUST_PROXY_HOPS` · `DATABASE_URL` · `DATABASE_DIRECT_URL` · `WEB_ORIGIN` (also the base address of Better Auth) · `ADMIN_ORIGIN` · `BETTER_AUTH_SECRET` · `GOOGLE_CLIENT_ID` · `GOOGLE_CLIENT_SECRET` · `R2_*` · `EMAIL_TRANSPORT` · `RESEND_API_KEY` · `EMAIL_FROM` · `VAPID_PUBLIC_KEY` · `VAPID_PRIVATE_KEY` · `VAPID_SUBJECT` · `AI_FAKE` · provider keys (`GEMINI_API_KEY`, `GROQ_API_KEY`, `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`) · `SENTRY_DSN` |
| `packages/db/.env` | migrations, seeds | `DATABASE_DIRECT_URL` (dev branch) |
| `apps/web/.env.local` | web | [`../frontend/README.md`](../frontend/README.md) §5 |
| `apps/admin/.env.local` | admin | [`../frontend/admin.md`](../frontend/admin.md) |

- `env.ts` validates every key with Zod at startup; an invalid or missing key stops the process naming the **key**, never printing its value.
- Production refuses `AI_FAKE=true` and `EMAIL_TRANSPORT=console`.
- Every app has a `.env.example` with every key; only non-secret local values (ports, `NODE_ENV`) are filled in. Real values come from the user, are never printed, logged or committed.

## 7. Time

`clock.now()` is the only source of "now" (tests pass a fixed clock). `toUserLocalDate(instant, timezone)` gives the learner's day. Never `new Date()` inside a use case or rule.
