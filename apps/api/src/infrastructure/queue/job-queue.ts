import type { DatabaseExecutor } from '@unblock/db/client';
import { sql } from 'drizzle-orm';
import { fromDrizzle, PgBoss, type ConstructorOptions } from 'pg-boss';
import type { z } from 'zod';

import type { AppDependencies } from '@/dependencies';
import type { JobDefinition } from '@/shared/define-job';
import type { Logger } from '@/shared/logger';

/** Background jobs on the same Postgres, through pg-boss (D-22). It needs a direct connection, not the pooled one. */
export class JobQueue {
  private readonly boss: PgBoss;

  constructor(options: ConstructorOptions, logger: Logger) {
    this.boss = new PgBoss(options);
    this.boss.on('error', (error) => {
      logger.error({ err: error }, 'job queue error');
    });
  }

  async start(): Promise<void> {
    await this.boss.start();
  }

  /** Takes no more jobs and waits for the ones that are running. */
  async stop(): Promise<void> {
    await this.boss.stop({ graceful: true });
  }

  /** Processes the queue of a job in this process and, for a periodic job, sets its schedule. */
  async work(job: JobDefinition, dependencies: AppDependencies): Promise<void> {
    await this.boss.createQueue(job.name);
    await this.boss.work<unknown>(job.name, async (receivedJobs) => {
      for (const receivedJob of receivedJobs) {
        await job.handler(job.payloadSchema.parse(receivedJob.data), dependencies);
      }
    });

    if (job.schedule) {
      await this.boss.schedule(job.name, job.schedule, {}, { tz: 'UTC', ...toRetryOptions(job) });
    }
  }

  /** Enqueues a job in the caller's transaction: if the transaction rolls back, the job never exists. */
  async send<PayloadSchema extends z.ZodType<object>>(
    job: JobDefinition<PayloadSchema>,
    payload: z.input<PayloadSchema> & object,
    tx: DatabaseExecutor,
  ): Promise<void> {
    await this.boss.send(job.name, payload, { db: fromDrizzle(tx, sql), ...toRetryOptions(job) });
  }
}

function toRetryOptions({ retry }: JobDefinition) {
  return { retryLimit: retry.limit, retryDelay: retry.delaySeconds, retryBackoff: retry.backoff };
}
