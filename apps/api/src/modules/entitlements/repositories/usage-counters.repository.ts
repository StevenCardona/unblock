import type { DatabaseExecutor } from '@unblock/db/client';
import { usageCounters, type UsageCounter } from '@unblock/db/schema/entitlements/usage-counters';
import { and, eq, inArray, sql } from 'drizzle-orm';

type Use = Pick<UsageCounter, 'userId' | 'featureKey' | 'periodStart'> & { amount: number; limit: number | null };

export class UsageCountersRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async listByPeriodStart(userId: string, periodStarts: string[]): Promise<UsageCounter[]> {
    return this.executor
      .select()
      .from(usageCounters)
      .where(and(eq(usageCounters.userId, userId), inArray(usageCounters.periodStart, periodStarts)));
  }

  /**
   * Adds a use when it fits in the limit, and tells whether it did. It is a single statement, so uses at the same
   * time cannot go over the limit together.
   */
  async addWithinLimit({ amount, limit, ...counter }: Use): Promise<boolean> {
    if (limit !== null && amount > limit) {
      return false;
    }

    const total = sql`${usageCounters.used} + ${amount}`;
    const addedCounters = await this.executor
      .insert(usageCounters)
      .values({ ...counter, used: amount })
      .onConflictDoUpdate({
        target: [usageCounters.userId, usageCounters.featureKey, usageCounters.periodStart],
        set: { used: total },
        setWhere: limit === null ? sql`true` : sql`${total} <= ${limit}`,
      })
      .returning({ used: usageCounters.used });

    return addedCounters.length > 0;
  }
}
