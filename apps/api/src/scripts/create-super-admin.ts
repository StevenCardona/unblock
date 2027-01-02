import { createAdminSchema } from '@unblock/contracts/admin/admin-account';

import { createAppDependencies } from '@/dependencies';
import { readEnvOrExit } from '@/env';
import { AdminsRepository } from '@/modules/auth/repositories/admins.repository';
import { CreateAdminUseCase } from '@/modules/auth/use-cases/create-admin/create-admin.use-case';

/**
 * Creates the first super admin; the next ones are created in the panel.
 * Usage: pnpm --filter @unblock/api admin:create-first <email> <name>
 */
const [email, ...nameWords] = process.argv.slice(2);
const admin = createAdminSchema.safeParse({ email, name: nameWords.join(' '), role: 'super_admin' });

if (!admin.success) {
  process.stderr.write('Usage: pnpm --filter @unblock/api admin:create-first <email> <name>\n');
  process.exit(1);
}

const dependencies = createAppDependencies(readEnvOrExit());

try {
  const superAdminIds = await dependencies.database.transaction((tx) =>
    new AdminsRepository(tx).lockActiveSuperAdmins(),
  );

  if (superAdminIds.length > 0) {
    throw new Error('There is a super admin already: create the others in the panel');
  }

  await new CreateAdminUseCase(dependencies).execute({ ...admin.data, actorId: null, requestId: null });
  process.stdout.write('First super admin created. The email has the link to create the password.\n');
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : 'Unknown error'}\n`);
  process.exitCode = 1;
} finally {
  await dependencies.closeDatabase();
}
