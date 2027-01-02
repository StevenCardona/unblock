import { adminRoleSchema, type AdminRole } from '@unblock/contracts/admin/admin-role';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

/** The roles with their names, for a select. The list keeps its identity, because the table columns depend on it. */
export function useRoleOptions(): { value: AdminRole; label: string }[] {
  const translate = useTranslations('common.roles');

  return useMemo(() => adminRoleSchema.options.map((role) => ({ value: role, label: translate(role) })), [translate]);
}
