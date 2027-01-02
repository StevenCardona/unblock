'use client';

import type { AuditEntry } from '@unblock/contracts/admin/audit-entry';
import { useFormatter, useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable';

type AuditTableProps = {
  entries: AuditEntry[];
  /** Must keep its identity between renders */
  onViewChange: (entry: AuditEntry) => void;
};

export function AuditTable({ entries, onViewChange }: AuditTableProps) {
  const translate = useTranslations('audit');
  const format = useFormatter();

  const columns = useMemo<DataTableColumn<AuditEntry>[]>(
    () => [
      {
        id: 'createdAt',
        header: translate('columns.createdAt'),
        cell: ({ row }) => (
          <time dateTime={row.original.createdAt} className="whitespace-nowrap">
            {format.dateTime(new Date(row.original.createdAt), { dateStyle: 'medium', timeStyle: 'short' })}
          </time>
        ),
      },
      {
        id: 'actor',
        header: translate('columns.actor'),
        cell: ({ row }) => row.original.actorName ?? translate('script'),
      },
      {
        id: 'action',
        header: translate('columns.action'),
        cell: ({ row }) => <code>{row.original.action}</code>,
      },
      {
        id: 'target',
        header: translate('columns.target'),
        cell: ({ row }) => (
          <code title={row.original.entityId}>
            {row.original.entity} · …{row.original.entityId.slice(-8)}
          </code>
        ),
      },
      {
        id: 'reason',
        header: translate('columns.reason'),
        cell: ({ row }) => row.original.reason ?? '—',
      },
      {
        id: 'change',
        header: translate('columns.change'),
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="small"
            onClick={() => {
              onViewChange(row.original);
            }}
          >
            {translate('viewChange')}
          </Button>
        ),
      },
    ],
    [translate, format, onViewChange],
  );

  return <DataTable caption={translate('title')} columns={columns} rows={entries} />;
}
