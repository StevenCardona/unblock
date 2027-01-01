import { avatarSchema } from '@unblock/contracts/avatar/avatar';
import { meSchema } from '@unblock/contracts/profile/me';
import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';
import { access } from '@/shared/http/access';
import { defineRoute } from '@/shared/http/define-route';

import { GetAvatarUseCase } from './use-cases/get-avatar/get-avatar.use-case.ts';
import { GetMeUseCase } from './use-cases/get-me/get-me.use-case.ts';
import { SaveAvatarUseCase } from './use-cases/save-avatar/save-avatar.use-case.ts';

export function createProfileRouter(dependencies: AppDependencies): Router {
  const router = Router();
  const getMe = new GetMeUseCase(dependencies);
  const getAvatar = new GetAvatarUseCase(dependencies);
  const saveAvatar = new SaveAvatarUseCase();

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

  defineRoute(router, {
    method: 'get',
    path: '/api/me/avatar',
    summary: 'Read the character of the learner, or the default one',
    tags: ['profile'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.reads,
    responses: { 200: avatarSchema },
    async handler({ actor }) {
      return { status: 200, body: await getAvatar.execute(actor) };
    },
  });

  defineRoute(router, {
    method: 'put',
    path: '/api/me/avatar',
    summary: 'Replace the character of the learner',
    tags: ['profile'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.writes,
    request: { body: avatarSchema },
    responses: { 200: avatarSchema },
    async handler({ actor, body }) {
      return { status: 200, body: await saveAvatar.execute(actor.userId, body.config, dependencies.database) };
    },
  });

  return router;
}
