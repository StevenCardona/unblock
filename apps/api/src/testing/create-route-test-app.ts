import express, { Router, type Express } from 'express';

import { errorHandler } from '@/shared/http/error-handler';
import { createRequestLogger } from '@/shared/http/request-logger';
import type { ReadActor, ReadAdminActor } from '@/shared/http/resolve-actor';
import { createLogger, type Logger } from '@/shared/logger';

/** An app with only the given routes, to test the HTTP layer without a business module. */
export function createRouteTestApp(
  addRoutes: (router: Router) => void,
  logger: Logger = createLogger('silent'),
  readActor: ReadActor = () => Promise.resolve(undefined),
  readAdminActor: ReadAdminActor = () => Promise.resolve(undefined),
): Express {
  const app = express();
  const router = Router();

  addRoutes(router);
  app.locals.readActor = readActor;
  app.locals.readAdminActor = readAdminActor;

  app.use(createRequestLogger(logger));
  app.use(express.json({ limit: '256kb' }));
  app.use(router);
  app.use(errorHandler);

  return app;
}
