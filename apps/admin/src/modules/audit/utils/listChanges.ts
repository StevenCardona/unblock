import type { AuditEntry } from '@unblock/contracts/admin/audit-entry';

type FieldChange = { field: string; before: unknown; after: unknown };

/** The fields that are different before and after. A new record has only the values after. */
export function listChanges({ before, after }: Pick<AuditEntry, 'before' | 'after'>): FieldChange[] {
  const fields = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])];

  return fields
    .map((field) => ({ field, before: before?.[field], after: after?.[field] }))
    .filter((change) => JSON.stringify(change.before) !== JSON.stringify(change.after));
}
