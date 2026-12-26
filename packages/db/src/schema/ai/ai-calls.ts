import { boolean, index, integer, numeric, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { primaryId } from '../primary-id.ts';
import { prompts } from './prompts.ts';

export const aiCallStatus = pgEnum('ai_call_status', ['ok', 'invalid_output', 'error']);

/** One row per call to a provider, retries and fallback included. Never the prompt text nor the answer. */
export const aiCalls = pgTable(
  'ai_calls',
  {
    id: primaryId(),
    capability: text('capability').notNull(),
    provider: text('provider').notNull(),
    model: text('model').notNull(),
    promptId: uuid('prompt_id')
      .notNull()
      .references(() => prompts.id),
    /** Null for system calls (nightly batches, admin drafts). */
    userId: uuid('user_id'),
    /** 1 for the first call of a run; retries and the fallback follow. */
    attempt: integer('attempt').notNull(),
    isFallback: boolean('is_fallback').notNull(),
    status: aiCallStatus('status').notNull(),
    errorCode: text('error_code'),
    inputTokens: integer('input_tokens').notNull(),
    outputTokens: integer('output_tokens').notNull(),
    costUsdEstimate: numeric('cost_usd_estimate', { precision: 12, scale: 6, mode: 'number' }).notNull(),
    latencyMs: integer('latency_ms').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('ai_calls_user_capability_created_index').on(table.userId, table.capability, table.createdAt)],
);

export type AiCall = typeof aiCalls.$inferSelect;
export type NewAiCall = typeof aiCalls.$inferInsert;
