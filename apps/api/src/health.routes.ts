import { healthSchema, type Health } from '@unblock/contracts/common/health';
import { Router } from 'express';

import { access } from '@/shared/http/access';
import { defineRoute } from '@/shared/http/define-route';

export function createHealthRouter(version: string): Router {
  const router = Router();

  defineRoute(router, {
    method: 'get',
    path: '/health',
    summary: 'Tell whether the process is up and which version it runs',
    tags: ['app'],
    access: access.public(),
    rateLimit: 'none',
    responses: { 200: healthSchema },
    handler() {
      const health: Health = { status: 'ok', version };

      return { status: 200, body: health };
    },
  });

  return router;
}
