import type { UiLanguage } from '@unblock/contracts/profile/ui-language';
import type { DatabaseExecutor } from '@unblock/db/client';
import { users, type User } from '@unblock/db/schema/auth/users';
import { userProfiles, type NewUserProfile, type UserProfile } from '@unblock/db/schema/profile/user-profiles';
import { eq, sql } from 'drizzle-orm';

export class UserProfilesRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async insert(profile: NewUserProfile): Promise<void> {
    await this.executor.insert(userProfiles).values(profile);
  }

  async update(userId: string, change: Partial<NewUserProfile>): Promise<void> {
    await this.executor
      .update(userProfiles)
      .set({ ...change, updatedAt: sql`now()` })
      .where(eq(userProfiles.userId, userId));
  }

  async findWithUser(userId: string): Promise<{ user: User; profile: UserProfile } | undefined> {
    const [row] = await this.executor
      .select({ user: users, profile: userProfiles })
      .from(userProfiles)
      .innerJoin(users, eq(users.id, userProfiles.userId))
      .where(eq(userProfiles.userId, userId));

    return row;
  }

  async findAccountStatus(userId: string): Promise<UserProfile['accountStatus'] | undefined> {
    const [profile] = await this.executor
      .select({ accountStatus: userProfiles.accountStatus })
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));

    return profile?.accountStatus;
  }

  async findUiLanguage(userId: string): Promise<UiLanguage | undefined> {
    const [profile] = await this.executor
      .select({ uiLanguage: userProfiles.uiLanguage })
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));

    return profile?.uiLanguage;
  }

  async findTimezone(userId: string): Promise<string | undefined> {
    const [profile] = await this.executor
      .select({ timezone: userProfiles.timezone })
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));

    return profile?.timezone;
  }
}
