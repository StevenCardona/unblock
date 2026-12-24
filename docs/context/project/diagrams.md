# Project — diagrams

The system at a glance, as Mermaid (rendered by GitHub and VS Code; edit with the `design-doc-mermaid` skill). Update a diagram in the same PR that changes what it shows.

## 1. System context

```mermaid
flowchart LR
  learner([Learner]) -->|PWA, push| web[Web app<br/>Next.js]
  team([Team]) --> admin[Admin app<br/>Next.js]
  web -->|same-origin /api| api[API<br/>Express]
  admin -->|same-origin /api| api
  api --> db[(Neon Postgres<br/>+ pgvector + pg-boss)]
  worker[Worker<br/>pg-boss jobs] --> db
  api --> r2[(Cloudflare R2<br/>audio, TTS, exports)]
  worker --> r2
  api --> ai[AI providers<br/>Gemini · Groq · Azure Speech]
  worker --> ai
  worker --> mail[Resend email]
  worker --> push[Web push]
  api --> google[Google sign-in]
  web -.-> obs[Sentry · PostHog]
  api -.-> obs
```

## 2. Request path inside the API

```mermaid
flowchart TB
  req[HTTP request] --> mw[helmet · request id · logs · rate limit]
  mw --> route["defineRoute: access → validate → handler"]
  route --> uc[Use case: prerequisites, entitlements, transaction]
  uc --> rules[Rules: pure functions]
  uc --> repo[Repositories: Drizzle, filtered by userId]
  uc --> svc[Services: settings · ai · storage · jobQueue]
  repo --> db[(Postgres)]
  route --> resp[Response parsed by schema]
  uc -. AppError .-> err[errorHandler → problem JSON]
```

## 3. Grading a spoken answer

```mermaid
sequenceDiagram
  participant B as Browser (player)
  participant A as API
  participant S as R2
  participant W as Worker
  participant P as AI providers
  B->>A: POST /api/media/uploads (attemptId)
  A-->>B: presigned PUT URL
  B->>S: PUT audio (webm/mp4)
  B->>A: POST /api/attempts/:id/submit
  A->>A: check audio (size, magic bytes), save, enqueue exercise.grade (same tx)
  A-->>B: 202 pending
  W->>P: speech.transcribe + speech.pronounce (parallel)
  W->>P: answer.evaluate (transcript + rubric)
  W->>W: combine scores, feedback, error bank, mastery (one tx)
  B->>A: GET grading status (poll)
  A-->>B: graded: scores + feedback
```

## 4. Web rendering of a product page

```mermaid
sequenceDiagram
  participant U as Browser
  participant N as Next.js server
  participant A as API
  U->>N: GET /map/worlds/team-daily
  N->>N: proxy.ts (cookie present?)
  N->>A: GET /api/me, /api/worlds/team-daily (cookie forwarded)
  A-->>N: JSON
  N-->>U: HTML + dehydrated queries (noindex)
  U->>U: hydrate client screen (React Query reuses data)
```

## 5. Spec cycle

```mermaid
flowchart LR
  kb[KB fact] --> draft[Spec Draft] --> review[Review with user] --> ready[Ready]
  ready --> prog[In progress<br/>spec branch, commits] --> close[Close-out + evidence]
  close --> pr[PR → CI green] --> ok{User approves?}
  ok -->|yes| dev[Merge into dev]
  ok -->|no| prog
  dev --> ms{Milestone done?}
  ms -->|yes| main[Release PR → main, tag, changelog]
```
