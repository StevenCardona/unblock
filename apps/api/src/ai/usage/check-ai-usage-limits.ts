import type { CapabilityName } from '@/ai/capabilities/capability-registry';
import type { AiUsageLimit } from '@/ai/capabilities/capability';
import { AppError } from '@/shared/errors/app-error';
import type { SettingsService } from '@/shared/settings/settings.service';

import type { AiCallsRepository } from './ai-calls.repository.ts';

type UsageCheck = { userId: string; capability: CapabilityName; limit: AiUsageLimit; now: Date };

type UsageCheckDependencies = { aiCalls: AiCallsRepository; settings: SettingsService };

/** Protects the provider quota from one learner. Two runs at the same instant can both pass: it is not a plan limit. */
export async function checkAiUsageLimits(
  { userId, capability, limit, now }: UsageCheck,
  { aiCalls, settings }: UsageCheckDependencies,
): Promise<void> {
  const maximumRuns = await settings.get(limit.settingKey);
  const windowStart = new Date(now.getTime() - limit.windowMs);
  const runs = await aiCalls.countRuns(userId, capability, windowStart);

  if (runs >= maximumRuns) {
    throw new AppError(429, 'ai.limit_reached');
  }
}
