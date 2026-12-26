import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { aiRoutes, type NewAiRouteRow } from '@unblock/db/schema/ai/ai-routes';

// Prices per million tokens at the paid tier, checked on 2026-12-25 (KB 14 §2.1)
const geminiFlashLite = { inputUsdPerMillionTokens: 0.3, outputUsdPerMillionTokens: 2.5 };
const groqGptOss = { inputUsdPerMillionTokens: 0.33, outputUsdPerMillionTokens: 0.71 };

// Temperatures: KB 14 §3, 0–0.3 to grade and about 0.7 to generate
const grading = { temperature: 0.2, maxOutputTokens: 4000, timeoutMs: 30_000, reasoningEffort: 'low' };
const generation = { temperature: 0.7, maxOutputTokens: 4000, timeoutMs: 45_000, reasoningEffort: 'low' };

export const aiRouteSeeds: readonly NewAiRouteRow[] = [
  routeSeed('answer.evaluate', grading),
  routeSeed('exercise.generate', generation),
];

/** Inserts or refreshes every route. A route that an admin edited is not touched. */
export async function seedAiRoutes(database: DatabaseExecutor): Promise<void> {
  await database
    .insert(aiRoutes)
    .values([...aiRouteSeeds])
    .onConflictDoUpdate({
      target: aiRoutes.capability,
      set: {
        provider: sql`excluded.provider`,
        model: sql`excluded.model`,
        params: sql`excluded.params`,
        fallbackProvider: sql`excluded.fallback_provider`,
        fallbackModel: sql`excluded.fallback_model`,
        fallbackParams: sql`excluded.fallback_params`,
        updatedAt: sql`now()`,
      },
      setWhere: sql`${aiRoutes.updatedBy} is null
        and (${aiRoutes.provider}, ${aiRoutes.model}, ${aiRoutes.params},
             ${aiRoutes.fallbackProvider}, ${aiRoutes.fallbackModel}, ${aiRoutes.fallbackParams})
          is distinct from (excluded.provider, excluded.model, excluded.params,
             excluded.fallback_provider, excluded.fallback_model, excluded.fallback_params)`,
    });
}

function routeSeed(capability: string, callParams: object): NewAiRouteRow {
  return {
    capability,
    provider: 'groq',
    model: 'openai/gpt-oss-120b',
    params: { ...callParams, ...groqGptOss },
    fallbackProvider: 'gemini',
    fallbackModel: 'gemini-3.5-flash-lite',
    fallbackParams: { ...callParams, ...geminiFlashLite },
  };
}
