import { entitlementsSchema } from '@unblock/contracts/entitlements/entitlement';
import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';
import { access } from '@/shared/http/access';
import { defineRoute } from '@/shared/http/define-route';

export function createEntitlementsRouter(dependencies: AppDependencies): Router {
  const router = Router();

  defineRoute(router, {
    method: 'get',
    path: '/api/me/entitlements',
    summary: 'List what the plan of the learner includes, with its limits and the use of the current period',
    tags: ['entitlements'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.reads,
    responses: { 200: entitlementsSchema },
    async handler({ actor }) {
      return { status: 200, body: await dependencies.entitlements.list(actor.userId) };
    },
  });

  return router;
}
