import { meSchema } from '@unblock/contracts/profile/me';
import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';
import { access } from '@/shared/http/access';
import { defineRoute } from '@/shared/http/define-route';

import { GetMeUseCase } from './use-cases/get-me/get-me.use-case.ts';

export function createProfileRouter(dependencies: AppDependencies): Router {
  const router = Router();
  const getMe = new GetMeUseCase(dependencies);

  defineRoute(router, {
    method: 'get',
    path: '/api/me',
    summary: 'Tell who is signed in and where they are in the journey',
    tags: ['profile'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.reads,
    responses: { 200: meSchema },
    async handler({ actor }) {
      return { status: 200, body: await getMe.execute(actor) };
    },
  });

  return router;
}
