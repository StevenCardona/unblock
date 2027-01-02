'use client';

import type { AuditEntry } from '@unblock/contracts/admin/audit-entry';
import { useTranslations } from 'next-intl';

import { listChanges } from '@/modules/audit/utils/listChanges';
import { Dialog } from '@/shared/components/Dialog';

type AuditChangeDialogProps = {
  entry: AuditEntry;
  onClose: () => void;
};

const formatValue = (value: unknown): string => (value === undefined ? '—' : JSON.stringify(value));

/** What an action changed: each field with its value before and after. */
export function AuditChangeDialog({ entry, onClose }: AuditChangeDialogProps) {
  const translate = useTranslations('audit');

  return (
    <Dialog title={entry.action} onClose={onClose}>
      <dl className="flex flex-col gap-3 text-small">
        {listChanges(entry).map(({ field, before, after }) => (
          <div key={field} className="rounded-md bg-sunken p-3">
            <dt className="font-bold">{field}</dt>
            <dd className="mt-1 wrap-anywhere">
              <span className="font-semibold">{translate('before')}:</span> <code>{formatValue(before)}</code>
            </dd>
            <dd className="wrap-anywhere">
              <span className="font-semibold">{translate('after')}:</span> <code>{formatValue(after)}</code>
            </dd>
          </div>
        ))}
      </dl>
    </Dialog>
  );
}
