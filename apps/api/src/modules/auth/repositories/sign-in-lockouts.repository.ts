import type { DatabaseExecutor } from '@unblock/db/client';
import { signInLockouts } from '@unblock/db/schema/auth/sign-in-lockouts';
import { and, eq, gt, sql } from 'drizzle-orm';

type FailedAttempt = {
  emailHash: string;
  failedAt: Date;
  /** Failures before this moment no longer count. */
  countedSince: Date;
  maxFailures: number;
  lockedUntil: Date;
};

export class SignInLockoutsRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async isLocked(emailHash: string, now: Date): Promise<boolean> {
    const lockouts = await this.executor
      .select({ emailHash: signInLockouts.emailHash })
      .from(signInLockouts)
      .where(and(eq(signInLockouts.emailHash, emailHash), gt(signInLockouts.lockedUntil, now)));

    return lockouts.length > 0;
  }

  /** Adds one failure in a single statement, so attempts at the same time are all counted. Returns the total. */
  async recordFailure(attempt: FailedAttempt): Promise<number> {
    const { emailHash, failedAt, countedSince, maxFailures, lockedUntil } = attempt;
    const isOld = sql`${signInLockouts.lastFailedAt} <= ${countedSince.toISOString()}::timestamptz`;
    const failedAttempts = sql<number>`case when ${isOld} then 1 else ${signInLockouts.failedAttempts} + 1 end`;
    const [lockout] = await this.executor
      .insert(signInLockouts)
      .values({
        emailHash,
        failedAttempts: 1,
        lastFailedAt: failedAt,
        lockedUntil: maxFailures === 1 ? lockedUntil : null,
      })
      .onConflictDoUpdate({
        target: signInLockouts.emailHash,
        set: {
          failedAttempts,
          lastFailedAt: failedAt,
          lockedUntil: sql`case when ${failedAttempts} >= ${maxFailures} then ${lockedUntil.toISOString()}::timestamptz end`,
        },
      })
      .returning({ failedAttempts: signInLockouts.failedAttempts });

    return lockout?.failedAttempts ?? 0;
  }

  async clear(emailHash: string): Promise<void> {
    await this.executor.delete(signInLockouts).where(eq(signInLockouts.emailHash, emailHash));
  }
}
