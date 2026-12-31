import type { LegalDocumentKind } from '@unblock/contracts/privacy/legal-document';
import type { DatabaseExecutor } from '@unblock/db/client';
import { legalDocuments, type LegalDocument } from '@unblock/db/schema/privacy/legal-documents';
import { and, desc, eq, lte } from 'drizzle-orm';

export class LegalDocumentsRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  /** The last version published up to `now`. */
  async findCurrent(kind: LegalDocumentKind, now: Date): Promise<LegalDocument | undefined> {
    const [document] = await this.executor
      .select()
      .from(legalDocuments)
      .where(and(eq(legalDocuments.kind, kind), lte(legalDocuments.publishedAt, now)))
      .orderBy(desc(legalDocuments.publishedAt))
      .limit(1);

    return document;
  }
}
