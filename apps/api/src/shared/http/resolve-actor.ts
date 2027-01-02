import type { Request, Response } from 'express';

import { forbidden, unauthenticated } from '@/shared/errors/app-error';

import type { Actor, AdminActor, RouteAccess } from './access.ts';

/** Reads the session of a request. It may renew the session cookie in the response. */
export type ReadActor = (request: Request, response: Response) => Promise<Actor | undefined>;

/** The same for the panel, which has its own cookie. Rejects a session without the authenticator app. */
export type ReadAdminActor = (request: Request, response: Response) => Promise<AdminActor | undefined>;

declare global {
  // Express declares the namespace for this, and only an interface can extend it
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
    interface Locals {
      /** Set once in `app.locals` by `buildApp`. */
      readActor: ReadActor;
      readAdminActor: ReadAdminActor;
      /** Set in `response.locals` when the caller has a session; rate limits count by it. */
      userId?: string;
    }
  }
}

/** Returns who is calling, or throws (api-access.md §2). */
export async function resolveActor(
  routeAccess: RouteAccess,
  request: Request,
  response: Response,
): Promise<Actor | undefined> {
  if (routeAccess.level === 'public') {
    return undefined;
  }

  const { readActor, readAdminActor } = request.app.locals as Express.Locals;
  const actor =
    routeAccess.level === 'admin' ? await readAdminActor(request, response) : await readActor(request, response);

  if (!actor) {
    throw unauthenticated();
  }
  if (routeAccess.level === 'admin' && !routeAccess.roles.some((role) => role === actor.role)) {
    throw forbidden('auth.forbidden');
  }

  response.locals.userId = actor.userId;

  return actor;
}
