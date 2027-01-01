import type { LegalDocumentKind, LegalDocumentResponse } from '@unblock/contracts/privacy/legal-document';
import { cacheLife } from 'next/cache';

import { getCurrentLegalDocument } from '@/shared/api/legalDocumentsApi';
import { publicServerApi } from '@/shared/api/publicServerApi';

/** Kept for a minute only: the sign-up accepts the version in force, so the page must not show an old one. */
export async function getCachedLegalDocument(kind: LegalDocumentKind): Promise<LegalDocumentResponse> {
  'use cache';
  cacheLife('minutes');

  return getCurrentLegalDocument(publicServerApi, kind);
}
