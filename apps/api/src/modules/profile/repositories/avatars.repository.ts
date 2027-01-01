import { avatarConfigSchema, type AvatarConfig } from '@unblock/contracts/avatar/avatar';
import type { DatabaseExecutor } from '@unblock/db/client';
import { avatars } from '@unblock/db/schema/profile/avatars';
import { eq, sql } from 'drizzle-orm';

export class AvatarsRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async findByUser(userId: string): Promise<AvatarConfig | undefined> {
    const [avatar] = await this.executor.select().from(avatars).where(eq(avatars.userId, userId));

    return avatar && avatarConfigSchema.parse(avatar.config);
  }

  async save(userId: string, config: AvatarConfig): Promise<void> {
    await this.executor
      .insert(avatars)
      .values({ userId, config })
      .onConflictDoUpdate({ target: avatars.userId, set: { config, updatedAt: sql`now()` } });
  }
}
