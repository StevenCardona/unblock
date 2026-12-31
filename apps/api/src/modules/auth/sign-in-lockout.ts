import { createHmac } from 'node:crypto';

import type { AppDependencies } from '@/dependencies';

import { SignInLockoutsRepository } from './repositories/sign-in-lockouts.repository.ts';

/** Locks an email after several wrong passwords or codes in a row (KB 02 §3). */
export class SignInLockout {
  private readonly lockouts: SignInLockoutsRepository;

  constructor(
    private readonly dependencies: Pick<AppDependencies, 'database' | 'clock' | 'settings'>,
    private readonly secret: string,
  ) {
    this.lockouts = new SignInLockoutsRepository(dependencies.database);
  }

  isLocked(email: string): Promise<boolean> {
    return this.lockouts.isLocked(this.hashEmail(email), this.dependencies.clock.now());
  }

  /** Returns for how long this failure locked the email, or nothing when it did not. */
  async recordFailure(email: string): Promise<{ lockoutMinutes: number } | undefined> {
    const { clock, settings } = this.dependencies;
    const maxFailures = await settings.get('auth.lockout_max_failures');
    const lockoutMinutes = await settings.get('auth.lockout_minutes');
    const failedAt = clock.now();
    const lockoutMs = lockoutMinutes * 60_000;

    const failedAttempts = await this.lockouts.recordFailure({
      emailHash: this.hashEmail(email),
      failedAt,
      countedSince: new Date(failedAt.getTime() - lockoutMs),
      maxFailures,
      lockedUntil: new Date(failedAt.getTime() + lockoutMs),
    });

    return failedAttempts === maxFailures ? { lockoutMinutes } : undefined;
  }

  async clear(email: string): Promise<void> {
    await this.lockouts.clear(this.hashEmail(email));
  }

  private hashEmail(email: string): string {
    return createHmac('sha256', this.secret).update(email.toLowerCase()).digest('hex');
  }
}
