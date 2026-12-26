import type { Database } from '@unblock/db/client';
import { aiRoutes } from '@unblock/db/schema/ai/ai-routes';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

import { aiProviders } from '@/ai/adapters/adapter-registry';
import type { CapabilityName } from '@/ai/capabilities/capability-registry';

export const modelParamsSchema = z.object({
  temperature: z.number().min(0).max(2),
  maxOutputTokens: z.int().min(1),
  timeoutMs: z.int().min(1),
  reasoningEffort: z.enum(['low', 'medium', 'high']).optional(),
  inputUsdPerMillionTokens: z.number().min(0),
  outputUsdPerMillionTokens: z.number().min(0),
});

export const modelTargetSchema = z.object({
  provider: z.enum(aiProviders),
  model: z.string().min(1),
  params: modelParamsSchema,
});

/** A model of a provider and how to call it. */
export type ModelTarget = z.infer<typeof modelTargetSchema>;

export type AiRoute = { main: ModelTarget; fallback: ModelTarget | undefined };

export class AiRoutesRepository {
  constructor(private readonly database: Database) {}

  /** Undefined when an admin turned the capability off or it has no route. */
  async findEnabled(capability: CapabilityName): Promise<AiRoute | undefined> {
    const [route] = await this.database.select().from(aiRoutes).where(eq(aiRoutes.capability, capability));

    if (!route?.isEnabled) {
      return undefined;
    }

    return {
      main: modelTargetSchema.parse(route),
      fallback:
        route.fallbackProvider === null
          ? undefined
          : modelTargetSchema.parse({
              provider: route.fallbackProvider,
              model: route.fallbackModel,
              params: route.fallbackParams,
            }),
    };
  }
}
