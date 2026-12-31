import type { LegalDocumentKind, LegalDocumentResponse } from '@unblock/contracts/privacy/legal-document';

import type { AppDependencies } from '@/dependencies';
import { notFound } from '@/shared/errors/app-error';
import { LegalDocumentsRepository } from '@/modules/privacy/repositories/legal-documents.repository';

/** The legal text in force, with its version (KB 13 §2). */
export class GetCurrentLegalDocumentUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database' | 'clock'>) {}

  async execute(kind: LegalDocumentKind): Promise<LegalDocumentResponse> {
    const { database, clock } = this.dependencies;
    const document = await new LegalDocumentsRepository(database).findCurrent(kind, clock.now());

    if (!document) {
      throw notFound('legal_document.not_found');
    }

    const { version, bodyEs, bodyEn, publishedAt } = document;

    return { kind, version, bodyEs, bodyEn, publishedAt: publishedAt.toISOString() };
  }
}
