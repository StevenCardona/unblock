# Backend — jobs and the worker

Heavy or scheduled work runs as pg-boss jobs in the worker process, never inline in a request (grading, notes, memories, notifications, plans). Decision D-22.

---

## 1. Worker process

- `src/worker.ts`: env → init Sentry (from S47) → `createAppDependencies` → start pg-boss on the **direct** Neon connection → register every definition in `src/jobs.ts` → schedule crons.
- Same code and dependencies as the API; no HTTP server.
- Graceful stop on `SIGTERM` (`boss.stop({ graceful: true })`), so a deploy does not cut a job in half.

## 2. Job definition

`defineJob` is in `shared/define-job.ts`; `JobQueue` (`infrastructure/queue/job-queue.ts`) runs the definitions.

```ts
// modules/exercises/jobs/exercise-grade.job.ts
export const exerciseGradeJob = defineJob({
  name: 'exercise.grade',
  payloadSchema: z.object({ attemptId: z.uuid() }),   // ids only, never personal data
  retry: { limit: 3, delaySeconds: 30, backoff: true },
  async handler(payload, dependencies) {
    const gradeAttempt = new GradeAttemptUseCase(dependencies);

    await gradeAttempt.execute(payload.attemptId);
  },
});
```

- Name `context.action` (kebab); payload validated with its schema before the handler runs.
- The handler calls **one** use case — the same layer rule as routes.
- **Idempotent:** pg-boss may deliver twice; the use case checks state first (an already graded attempt is skipped).
- Sent inside the use case's transaction when the triggering action writes data (`jobQueue.send(job, payload, tx)`).
- Periodic jobs declare `schedule` (cron, UTC). Learner-local schedules run **hourly** and select the users whose local time matches (timezone from the profile).
- Failed jobs after the last retry go to pg-boss's failed state, are logged and reported to Sentry; the admin sees counts (S44).

## 3. Jobs of the MVP

| Job | Trigger | Does | Spec |
| --- | --- | --- | --- |
| `exercise.grade` | On submit of an open or spoken answer | STT + pronunciation + evaluation; scores, feedback, errors | S17 |
| `exercise.pregenerate` | Plan generation, pool below threshold | Generates exercises for upcoming stages into the shared pool | S16 |
| `plan.generate-daily` | Hourly; users whose local time is 02:00 | Builds tomorrow's plan and pre-generates its exercises | S24 |
| `stage.notes` | On stage completed | Generates the stage notes | S31 |
| `memory.extract` | Every 10 new free texts or weekly | Updates memories and communication profile | S26 |
| `streak.close-day` | Hourly; users whose local day just ended | Applies freeze or loses streak, resets daily quests | S27 |
| `notifications.schedule` | Every 15 min | Applies the ladder and limits, enqueues sends | S33 |
| `notifications.copy` | Nightly | Pre-writes personalised texts in batch | S33 |
| `notifications.send` | Queue | Web push / email | S33 |
| `media.retention` | Daily | Deletes practice audio older than 90 days (KB 13 §3) | S17 |
| `tts.warm-cache` | On publish of glossary or concepts | Generates audio once | S31 |
| `privacy.process-requests` | Hourly | Exports and deletions after the grace period | S36 |

Numbers in the table (02:00, 90 days, every 10 texts) are KB values and live in `app_settings`.

## 4. Why pg-boss

Same database, no new service; jobs enqueue in the same transaction as the write; cron scheduling built in; enough throughput for the MVP. If it becomes a bottleneck, the queue moves to Redis/BullMQ behind the same `JobQueue` type — only `infrastructure/queue/` changes.
