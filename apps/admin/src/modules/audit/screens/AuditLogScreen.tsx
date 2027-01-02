'use client';

import type { AuditEntry, AuditLogQuery } from '@unblock/contracts/admin/audit-entry';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useAdmins } from '@/modules/admins/hooks/useAdmins';
import { AuditChangeDialog } from '@/modules/audit/components/AuditChangeDialog';
import { AuditTable } from '@/modules/audit/components/AuditTable';
import { useAuditLog } from '@/modules/audit/hooks/useAuditLog';
import { buildAuditPath } from '@/modules/audit/utils/buildAuditPath';
import { PageHeader } from '@/shared/components/PageHeader';
import { Pagination } from '@/shared/components/Pagination';
import { SelectField } from '@/shared/components/SelectField';

type AuditLogScreenProps = {
  query: AuditLogQuery;
};

/** Who changed what and when (KB 11 §1). Read only: entries are never edited or deleted. */
export function AuditLogScreen({ query }: AuditLogScreenProps) {
  const translate = useTranslations('audit');
  const router = useRouter();
  const admins = useAdmins();
  const { items, page, pageSize, total } = useAuditLog(query);
  const [openEntry, setOpenEntry] = useState<AuditEntry>();
  const people = [
    { value: '', label: translate('everyone') },
    ...admins.map(({ id, name }) => ({ value: id, label: name })),
  ];

  return (
    <>
      <PageHeader title={translate('title')} description={translate('description')} />
      <div className="mb-4 flex">
        <SelectField
          id="audit-actor"
          label={translate('person')}
          options={people}
          value={query.actorId ?? ''}
          onChange={(event) => {
            router.push(buildAuditPath({ page: 1, actorId: event.target.value || undefined }));
          }}
        />
      </div>
      {items.length === 0 ? (
        <div className="rounded-lg border border-border bg-card px-4 py-12 text-center">
          <h2 className="text-h3">{translate('empty.title')}</h2>
          <p className="mt-1 text-ink-soft">{translate('empty.description')}</p>
        </div>
      ) : (
        <>
          <AuditTable entries={items} onViewChange={setOpenEntry} />
          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            buildHref={(targetPage) => buildAuditPath({ page: targetPage, actorId: query.actorId })}
          />
        </>
      )}
      {openEntry && (
        <AuditChangeDialog
          entry={openEntry}
          onClose={() => {
            setOpenEntry(undefined);
          }}
        />
      )}
    </>
  );
}
