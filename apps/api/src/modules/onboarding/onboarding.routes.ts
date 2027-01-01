import {
  onboardingAnswersSchema,
  onboardingSchema,
  onboardingStepParamsSchema,
} from '@unblock/contracts/onboarding/onboarding';
import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';
import { access } from '@/shared/http/access';
import { defineRoute } from '@/shared/http/define-route';

import { CompleteOnboardingUseCase } from './use-cases/complete-onboarding/complete-onboarding.use-case.ts';
import { GetOnboardingUseCase } from './use-cases/get-onboarding/get-onboarding.use-case.ts';
import { SaveOnboardingStepUseCase } from './use-cases/save-onboarding-step/save-onboarding-step.use-case.ts';

export function createOnboardingRouter(dependencies: AppDependencies): Router {
  const router = Router();
  const getOnboarding = new GetOnboardingUseCase(dependencies);
  const saveOnboardingStep = new SaveOnboardingStepUseCase(dependencies);
  const completeOnboarding = new CompleteOnboardingUseCase(dependencies);

  defineRoute(router, {
    method: 'get',
    path: '/api/onboarding',
    summary: 'Read the onboarding questions with the answers of the learner and the step to continue from',
    tags: ['onboarding'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.reads,
    responses: { 200: onboardingSchema },
    async handler({ actor }) {
      return { status: 200, body: await getOnboarding.execute(actor) };
    },
  });

  defineRoute(router, {
    method: 'put',
    path: '/api/onboarding/steps/:step',
    summary: 'Save the answers of one step; someone under 18 gets a 403 and a blocked account',
    tags: ['onboarding'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.writes,
    request: { params: onboardingStepParamsSchema, body: onboardingAnswersSchema },
    responses: { 200: onboardingSchema },
    async handler({ actor, params, body }) {
      const input = { step: params.step, answers: body.answers };

      return { status: 200, body: await saveOnboardingStep.execute(actor, input) };
    },
  });

  defineRoute(router, {
    method: 'post',
    path: '/api/onboarding/complete',
    summary: 'End the onboarding once every step has an answer',
    tags: ['onboarding'],
    access: access.session(),
    rateLimit: dependencies.rateLimitPolicies.writes,
    responses: { 204: null },
    async handler({ actor }) {
      await completeOnboarding.execute(actor);

      return { status: 204 };
    },
  });

  return router;
}
