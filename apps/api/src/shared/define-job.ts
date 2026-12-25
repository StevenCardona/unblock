import type { z } from 'zod';

import type { AppDependencies } from '@/dependencies';

/** A background job: what it receives, how it retries and the use case it calls (jobs.md §2). */
export type JobDefinition<PayloadSchema extends z.ZodType = z.ZodType> = {
  /** `context.action` */
  name: string;
  /** Ids only, never personal data. */
  payloadSchema: PayloadSchema;
  retry: { limit: number; delaySeconds: number; backoff: boolean };
  /** Cron expression in UTC. A scheduled job receives an empty object. */
  schedule?: string;
  handler(payload: z.output<PayloadSchema>, dependencies: AppDependencies): Promise<void>;
};

/** Only infers the payload type from its schema. */
export function defineJob<PayloadSchema extends z.ZodType>(
  job: JobDefinition<PayloadSchema>,
): JobDefinition<PayloadSchema> {
  return job;
}
