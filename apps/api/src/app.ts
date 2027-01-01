import { Scalar } from '@scalar/express-api-reference';
import express, { type Express } from 'express';
import helmet, { type HelmetOptions } from 'helmet';

import type { AppDependencies } from '@/dependencies';
import type { Env } from '@/env';
import { createHealthRouter } from '@/health.routes';
import { createAdminRouter } from '@/modules/admin/admin.admin-routes';
import { createAuthAdminRouter } from '@/modules/auth/auth.admin-routes';
import { createAuthRouter } from '@/modules/auth/auth.routes';
import { createCurriculumRouter } from '@/modules/curriculum/curriculum.routes';
import { createEntitlementsRouter } from '@/modules/entitlements/entitlements.routes';
import { createOnboardingRouter } from '@/modules/onboarding/onboarding.routes';
import { createPrivacyRouter } from '@/modules/privacy/privacy.routes';
import { createProfileRouter } from '@/modules/profile/profile.routes';
import { generateOpenApiDocument } from '@/openapi';
import { errorHandler } from '@/shared/http/error-handler';
import { rejectWhileDraining } from '@/shared/http/graceful-shutdown';
import { notFoundHandler } from '@/shared/http/not-found-handler';
import { createRequestLogger } from '@/shared/http/request-logger';

import packageJson from '../package.json' with { type: 'json' };

// security.md §1: no page may embed a response of the API
const helmetOptions: HelmetOptions = {
  contentSecurityPolicy: { directives: { frameAncestors: ["'none'"] } },
  xFrameOptions: { action: 'deny' },
};

/** Builds the Express app. The order of the middleware is part of the security model (http.md §2). */
export function buildApp(dependencies: AppDependencies, env: Env): Express {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY_HOPS);
  app.use(createRequestLogger(dependencies.logger));
  app.use(helmet(helmetOptions));
  app.use(rejectWhileDraining(dependencies.serverState));
  app.use(createHealthRouter(dependencies, packageJson.version));
  app.use(express.json({ limit: '256kb' }));
  app.use('/api', dependencies.rateLimitPolicies.default);

  app.locals.readActor = (request, response) => dependencies.auth.readActor(request, response);
  app.locals.readAdminActor = (request, response) => dependencies.auth.readAdminActor(request, response);
  app.use(createAuthRouter(dependencies));
  app.use(createAuthAdminRouter(dependencies));
  app.use(createAdminRouter(dependencies));
  app.use(createProfileRouter(dependencies));
  app.use(createEntitlementsRouter(dependencies));
  app.use(createOnboardingRouter(dependencies));
  app.use(createCurriculumRouter(dependencies));
  app.use(createPrivacyRouter(dependencies));

  if (env.NODE_ENV === 'development') {
    mountApiReference(app);
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const apiReferenceOptions = {
  url: '/openapi.json',
  // Keep our API description out of Scalar's own services
  showDeveloperTools: 'never',
  hideClientButton: true,
  telemetry: false,
  agent: { disabled: true },
} as const;

/** Development only: Scalar loads its script from a CDN, which the default policy of helmet blocks. */
function mountApiReference(app: Express): void {
  const apiReferencePolicy = helmet.contentSecurityPolicy({
    directives: {
      frameAncestors: ["'none'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
      upgradeInsecureRequests: null,
    },
  });

  app.get('/openapi.json', (_request, response) => {
    response.json(generateOpenApiDocument(packageJson.version));
  });
  app.get('/docs', apiReferencePolicy, Scalar(apiReferenceOptions));
}
