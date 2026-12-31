import { fromPglite } from 'pg-boss';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';

import type { AppDependencies } from '@/dependencies';
import { defineJob } from '@/shared/define-job';
import { createTestDatabase } from '@/testing/create-test-database';
import { createTestDependencies } from '@/testing/create-test-dependencies';

import { JobQueue } from './job-queue.ts';

let dependencies: AppDependencies;
let jobQueue: JobQueue;

beforeEach(async () => {
  const testDatabase = await createTestDatabase();

  dependencies = await createTestDependencies({ testDatabase });
  jobQueue = new JobQueue({ db: fromPglite(testDatabase.pglite) }, dependencies.logger);
  await jobQueue.start();
});

afterEach(async () => {
  await jobQueue.stop();
  await dependencies.closeDatabase();
});

/** A job that hands the label of each payload to the test. */
function defineTestJob(onLabel: (label: string) => Promise<void> | void) {
  return defineJob({
    name: 'test.record',
    payloadSchema: z.object({ label: z.string() }),
    retry: { limit: 0, delaySeconds: 1, backoff: false },
    async handler({ label }) {
      await onLabel(label);
    },
  });
}

describe('JobQueue', () => {
  it('runs a job sent in a committed transaction and never one sent in a rolled-back transaction', async () => {
    const receivedLabels: string[] = [];
    const committedJobRan = Promise.withResolvers<undefined>();
    const job = defineTestJob((label) => {
      receivedLabels.push(label);
      if (label === 'committed') {
        committedJobRan.resolve(undefined);
      }
    });
    await jobQueue.work(job, dependencies);

    const rolledBackWrite = dependencies.database.transaction(async (tx) => {
      await jobQueue.send(job, { label: 'rolled back' }, tx);
      throw new Error('business write failed');
    });
    await expect(rolledBackWrite).rejects.toThrow('business write failed');
    await dependencies.database.transaction((tx) => jobQueue.send(job, { label: 'committed' }, tx));
    await committedJobRan.promise;

    // Jobs run in the order they were sent: a surviving first job would be here
    expect(receivedLabels).toEqual(['committed']);
  });

  it('waits for the running job when it stops', async () => {
    const jobStarted = Promise.withResolvers<undefined>();
    const jobReleased = Promise.withResolvers<undefined>();
    const events: string[] = [];
    const job = defineTestJob(async () => {
      jobStarted.resolve(undefined);
      await jobReleased.promise;
      events.push('job finished');
    });
    await jobQueue.work(job, dependencies);
    await jobQueue.send(job, { label: 'slow' }, dependencies.database);
    await jobStarted.promise;

    const stopped = jobQueue.stop().then(() => events.push('queue stopped'));
    jobReleased.resolve(undefined);
    await stopped;

    expect(events).toEqual(['job finished', 'queue stopped']);
  });
});
