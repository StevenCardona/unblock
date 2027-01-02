import type { AdminRole } from '@unblock/contracts/admin/admin-role';
import type { DatabaseExecutor } from '@unblock/db/client';
import { sessions } from '@unblock/db/schema/auth/sessions';
import { twoFactors } from '@unblock/db/schema/auth/two-factors';
import { users } from '@unblock/db/schema/auth/users';
import { and, asc, eq, ne, sql } from 'drizzle-orm';

export type Admin = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  hasAuthenticator: boolean;
  lastSignInAt: Date | null;
};

const isTeamMember = ne(users.role, 'user');

const adminColumns = {
  id: users.id,
  name: users.name,
  email: users.email,
  // The conditions of every query here leave the learners out
  role: sql<AdminRole>`${users.role}`,
  isActive: sql<boolean>`not ${users.banned}`,
  hasAuthenticator: sql<boolean>`coalesce(${twoFactors.verified}, false)`,
  lastSignInAt: users.lastSignInAt,
};

/** The accounts of the team: users with any role but `user`. */
export class AdminsRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  list(): Promise<Admin[]> {
    return this.executor
      .select(adminColumns)
      .from(users)
      .leftJoin(twoFactors, eq(twoFactors.userId, users.id))
      .where(isTeamMember)
      .orderBy(asc(users.createdAt));
  }

  async find(adminId: string): Promise<Admin | undefined> {
    const [admin] = await this.executor
      .select(adminColumns)
      .from(users)
      .leftJoin(twoFactors, eq(twoFactors.userId, users.id))
      .where(and(eq(users.id, adminId), isTeamMember));

    return admin;
  }

  async isEmailTaken(email: string): Promise<boolean> {
    const [user] = await this.executor.select({ id: users.id }).from(users).where(eq(users.email, email));

    return user !== undefined;
  }

  /** Two changes at the same time wait for each other, so they cannot remove the last two super admins. */
  async lockActiveSuperAdmins(): Promise<string[]> {
    const superAdmins = await this.executor
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.role, 'super_admin'), eq(users.banned, false)))
      .orderBy(asc(users.id))
      .for('update');

    return superAdmins.map(({ id }) => id);
  }

  async insert(admin: Pick<Admin, 'name' | 'email' | 'role'>): Promise<string> {
    const [user] = await this.executor
      .insert(users)
      .values({
        ...admin,
        // A super admin vouches for the address, and its owner still needs a code to create the password
        emailVerified: true,
        // Turned on when the authenticator app is set up
        twoFactorEnabled: false,
      })
      .returning({ id: users.id });

    if (!user) {
      throw new Error('The admin was not saved');
    }

    return user.id;
  }

  async update(adminId: string, { role, isActive }: Pick<Admin, 'role' | 'isActive'>): Promise<void> {
    await this.executor
      .update(users)
      .set({ role, banned: !isActive, updatedAt: sql`now()` })
      .where(eq(users.id, adminId));
  }

  async closeSessions(adminId: string): Promise<void> {
    await this.executor.delete(sessions).where(eq(sessions.userId, adminId));
  }
}
