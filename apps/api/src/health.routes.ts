import { healthSchema, type Health } from '@unblock/contracts/common/health';
import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';
import { access } from '@/shared/http/access';
import { assertDatabaseReachable } from '@/shared/http/assert-database-reachable';
import { defineRoute } from '@/shared/http/define-route';

type HealthDependencies = Pick<AppDependencies, 'database' | 'logger'>;

export function createHealthRouter(dependencies: HealthDependencies, version: string): Router {
  const router = Router();

  defineRoute(router, {
    method: 'get',
    path: '/health',
    summary: 'Tell whether the process and its database are up, and which version runs',
    tags: ['app'],
    access: access.public(),
    rateLimit: 'none',
    responses: { 200: healthSchema },
    async handler() {
      await assertDatabaseReachable(dependencies);

      const health: Health = { status: 'ok', version };

      return { status: 200, body: health };
    },
  });

  return router;
}
