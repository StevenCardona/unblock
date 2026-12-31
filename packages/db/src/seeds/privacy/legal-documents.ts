import type { DatabaseExecutor } from '@unblock/db/client';
import { legalDocuments, type NewLegalDocument } from '@unblock/db/schema/privacy/legal-documents';

const draftVersion = '0.1-draft';
// In the past for every clock, also the fixed one of the tests
const draftPublishedAt = new Date('2026-01-01T00:00:00Z');

const draftNoticeEs = 'BORRADOR. Texto provisional para desarrollo, sin validez legal.';
const draftNoticeEn = 'DRAFT. Placeholder text for development, with no legal effect.';

/** Placeholders: the user or a lawyer writes the final texts before launch (KB 13), as a new version. */
export const legalDocumentSeeds: readonly NewLegalDocument[] = [
  {
    kind: 'terms',
    version: draftVersion,
    bodyEs: `# Términos y condiciones\n\n${draftNoticeEs}`,
    bodyEn: `# Terms and conditions\n\n${draftNoticeEn}`,
    publishedAt: draftPublishedAt,
  },
  {
    kind: 'privacy',
    version: draftVersion,
    bodyEs: `# Política de tratamiento de datos\n\n${draftNoticeEs}`,
    bodyEn: `# Privacy policy\n\n${draftNoticeEn}`,
    publishedAt: draftPublishedAt,
  },
];

/** Inserts the versions that are missing. A published version is never changed. */
export async function seedLegalDocuments(database: DatabaseExecutor): Promise<void> {
  await database
    .insert(legalDocuments)
    .values([...legalDocumentSeeds])
    .onConflictDoNothing({ target: [legalDocuments.kind, legalDocuments.version] });
}
