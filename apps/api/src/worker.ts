import { createAppDependencies } from '@/dependencies';
import { readEnvOrExit } from '@/env';
import { JobQueue } from '@/infrastructure/queue/job-queue';
import { jobs } from '@/jobs';

const env = readEnvOrExit();
const dependencies = createAppDependencies(env);
const { logger, closeDatabase } = dependencies;
const jobQueue = new JobQueue({ connectionString: env.DATABASE_DIRECT_URL }, logger);

try {
  await jobQueue.start();
  for (const job of jobs) {
    await jobQueue.work(job, dependencies);
  }
  logger.info({ jobs: jobs.length }, 'worker ready');
} catch (error) {
  logger.error({ err: error }, 'worker could not start');
  process.exit(1);
}

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(signal, () => {
    void shutDown(signal);
  });
}

async function shutDown(signal: NodeJS.Signals): Promise<void> {
  logger.info({ signal }, 'worker stopping');

  await jobQueue.stop();
  await closeDatabase();

  logger.info('worker stopped');
  process.exit(0);
}
