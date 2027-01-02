'use client';

import type { AdminAccount } from '@unblock/contracts/admin/admin-account';
import { adminRoleSchema } from '@unblock/contracts/admin/admin-role';
import { useFormatter, useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { useAdmins } from '@/modules/admins/hooks/useAdmins';
import { useRoleOptions } from '@/modules/admins/hooks/useRoleOptions';
import type { PendingChange } from '@/modules/admins/models/PendingChange';
import { useAdminMe } from '@/modules/auth/hooks/useAdminMe';
import { Badge } from '@/shared/components/Badge';
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable';
import { SelectField } from '@/shared/components/SelectField';

type AdminsTableProps = {
  /** Must keep its identity between renders */
  onChange: (pendingChange: PendingChange) => void;
};

/** The team. Nobody changes their own row, so nobody locks themselves out by accident. */
export function AdminsTable({ onChange }: AdminsTableProps) {
  const translate = useTranslations('admins');
  const translateRole = useTranslations('common.roles');
  const format = useFormatter();
  const admins = useAdmins();
  const me = useAdminMe();
  const roleOptions = useRoleOptions();

  const columns = useMemo<DataTableColumn<AdminAccount>[]>(
    () => [
      {
        id: 'person',
        header: translate('columns.person'),
        cell: ({ row: { original: admin } }) => (
          <>
            <span className="flex flex-wrap items-center gap-2 font-bold">
              {admin.name}
              {admin.id === me.id && <Badge tone="neutral">{translate('you')}</Badge>}
            </span>
            <span className="block text-ink-soft">{admin.email}</span>
          </>
        ),
      },
      {
        id: 'role',
        header: translate('columns.role'),
        cell: ({ row: { original: admin } }) =>
          admin.id === me.id ? (
            <Badge tone="brand">{translateRole(admin.role)}</Badge>
          ) : (
            <SelectField
              id={`role-${admin.id}`}
              label={translate('roleOf', { name: admin.name })}
              isLabelHidden
              options={roleOptions}
              value={admin.role}
              onChange={(event) => {
                onChange({ admin, role: adminRoleSchema.parse(event.target.value) });
              }}
            />
          ),
      },
      {
        id: 'authenticator',
        header: translate('columns.authenticator'),
        cell: ({ row: { original: admin } }) =>
          admin.hasAuthenticator ? (
            <Badge tone="success">{translate('authenticatorReady')}</Badge>
          ) : (
            <Badge tone="warning">{translate('authenticatorPending')}</Badge>
          ),
      },
      {
        id: 'lastSignIn',
        header: translate('columns.lastSignIn'),
        cell: ({ row: { original: admin } }) =>
          admin.lastSignInAt === null
            ? translate('neverSignedIn')
            : format.dateTime(new Date(admin.lastSignInAt), { dateStyle: 'medium' }),
      },
      {
        id: 'access',
        header: translate('columns.access'),
        cell: ({ row: { original: admin } }) =>
          admin.id !== me.id && (
            <span className="flex flex-wrap items-center gap-2">
              {!admin.isActive && <Badge tone="danger">{translate('inactive')}</Badge>}
              <Button
                variant="ghost"
                size="small"
                aria-label={`${translate(admin.isActive ? 'deactivate' : 'activate')}: ${admin.name}`}
                onClick={() => {
                  onChange({ admin, isActive: !admin.isActive });
                }}
              >
                {translate(admin.isActive ? 'deactivate' : 'activate')}
              </Button>
            </span>
          ),
      },
    ],
    [translate, translateRole, format, me.id, roleOptions, onChange],
  );

  return <DataTable caption={translate('title')} columns={columns} rows={admins} />;
}
