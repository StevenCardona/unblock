import type { LegalDocumentKind, LegalDocumentResponse } from '@unblock/contracts/privacy/legal-document';

import type { ApiClient } from './ApiClient';

/** The version in force of a legal text: the legal pages show it and the sign-up accepts it. */
export function getCurrentLegalDocument(
  apiClient: Pick<ApiClient, 'get'>,
  kind: LegalDocumentKind,
): Promise<LegalDocumentResponse> {
  return apiClient.get(`/api/legal-documents/${kind}/current`);
}
