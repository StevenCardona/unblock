import type { DatabaseExecutor } from '@unblock/db/client';
import { users } from '@unblock/db/schema/auth/users';
import { and, eq } from 'drizzle-orm';

export class UsersRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async deleteUnverified(email: string): Promise<void> {
    await this.executor.delete(users).where(and(eq(users.email, email), eq(users.emailVerified, false)));
  }

  async recordSignIn(userId: string, signedInAt: Date): Promise<void> {
    await this.executor.update(users).set({ lastSignInAt: signedInAt }).where(eq(users.id, userId));
  }

  async delete(userId: string): Promise<void> {
    await this.executor.delete(users).where(eq(users.id, userId));
  }
}
