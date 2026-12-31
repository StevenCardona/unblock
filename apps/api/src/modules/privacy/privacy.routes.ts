import { legalDocumentParamsSchema, legalDocumentSchema } from '@unblock/contracts/privacy/legal-document';
import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';
import { access } from '@/shared/http/access';
import { defineRoute } from '@/shared/http/define-route';

import { GetCurrentLegalDocumentUseCase } from './use-cases/get-current-legal-document/get-current-legal-document.use-case.ts';

export function createPrivacyRouter(dependencies: AppDependencies): Router {
  const router = Router();
  const getCurrentLegalDocument = new GetCurrentLegalDocumentUseCase(dependencies);

  defineRoute(router, {
    method: 'get',
    path: '/api/legal-documents/:kind/current',
    summary: 'Read the version in force of the terms or the privacy policy',
    tags: ['privacy'],
    access: access.public(),
    rateLimit: dependencies.rateLimitPolicies.reads,
    request: { params: legalDocumentParamsSchema },
    responses: { 200: legalDocumentSchema },
    async handler({ params }) {
      return { status: 200, body: await getCurrentLegalDocument.execute(params.kind) };
    },
  });

  return router;
}
