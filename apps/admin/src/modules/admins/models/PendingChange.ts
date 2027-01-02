import type { AdminAccount } from '@unblock/contracts/admin/admin-account';
import type { AdminRole } from '@unblock/contracts/admin/admin-role';

/** A change that waits for the person to confirm it. */
export type PendingChange = { admin: AdminAccount } & ({ role: AdminRole } | { isActive: boolean });
