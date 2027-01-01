import { auditLogQuerySchema, auditLogSchema } from '@unblock/contracts/admin/audit-entry';
import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';
import { access } from '@/shared/http/access';
import { defineRoute } from '@/shared/http/define-route';

import { ListAuditLogUseCase } from './use-cases/list-audit-log/list-audit-log.use-case.ts';

export function createAdminRouter(dependencies: AppDependencies): Router {
  const router = Router();
  const listAuditLog = new ListAuditLogUseCase(dependencies);

  defineRoute(router, {
    method: 'get',
    path: '/api/admin/audit-log',
    summary: 'Read the changes made from the panel, newest first',
    tags: ['admin'],
    access: access.admin(['super_admin']),
    rateLimit: dependencies.rateLimitPolicies.admin,
    request: { query: auditLogQuerySchema },
    responses: { 200: auditLogSchema },
    async handler({ query }) {
      return { status: 200, body: await listAuditLog.execute(query) };
    },
  });

  return router;
}
