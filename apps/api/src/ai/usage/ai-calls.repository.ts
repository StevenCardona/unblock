import type { Database } from '@unblock/db/client';
import { aiCalls, type NewAiCall } from '@unblock/db/schema/ai/ai-calls';
import { and, count, eq, gt } from 'drizzle-orm';

import type { CapabilityName } from '@/ai/capabilities/capability-registry';

export class AiCallsRepository {
  constructor(private readonly database: Database) {}

  async insert(call: NewAiCall): Promise<void> {
    await this.database.insert(aiCalls).values(call);
  }

  /** Retries and fallback calls are part of the same run: only its first call counts. */
  async countRuns(userId: string, capability: CapabilityName, since: Date): Promise<number> {
    const [runs] = await this.database
      .select({ total: count() })
      .from(aiCalls)
      .where(
        and(
          eq(aiCalls.userId, userId),
          eq(aiCalls.capability, capability),
          eq(aiCalls.attempt, 1),
          gt(aiCalls.createdAt, since),
        ),
      );

    return runs?.total ?? 0;
  }
}
