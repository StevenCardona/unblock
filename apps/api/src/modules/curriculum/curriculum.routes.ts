import { seasonMapSchema } from '@unblock/contracts/curriculum/season-map';
import { worldParamsSchema, worldSchema } from '@unblock/contracts/curriculum/world';
import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';
import { access } from '@/shared/http/access';
import { defineRoute } from '@/shared/http/define-route';

import { GetSeasonMapUseCase } from './use-cases/get-season-map/get-season-map.use-case.ts';
import { GetWorldUseCase } from './use-cases/get-world/get-world.use-case.ts';

export function createCurriculumRouter(dependencies: AppDependencies): Router {
  const router = Router();
  const getSeasonMap = new GetSeasonMapUseCase(dependencies);
  const getWorld = new GetWorldUseCase(dependencies);

  defineRoute(router, {
    method: 'get',
    path: '/api/map',
    summary: 'Read the season of the learner with its worlds in their order; needs the onboarding completed',
    tags: ['curriculum'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.reads,
    responses: { 200: seasonMapSchema },
    async handler({ actor }) {
      return { status: 200, body: await getSeasonMap.execute(actor) };
    },
  });

  defineRoute(router, {
    method: 'get',
    path: '/api/worlds/:worldKey',
    summary: 'Read a world of the season of the learner with its guide and stages; needs the onboarding completed',
    tags: ['curriculum'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.reads,
    request: { params: worldParamsSchema },
    responses: { 200: worldSchema },
    async handler({ actor, params }) {
      return { status: 200, body: await getWorld.execute(actor, params.worldKey) };
    },
  });

  return router;
}
