import type { Request, RequestHandler, Response } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { z } from 'zod';

import { AppError } from '@/shared/errors/app-error';
import type { SettingsService } from '@/shared/settings/settings.service';

type CallerKey = (request: Request, response: Response) => string;

type RateLimitPolicy = { limit: () => Promise<number>; windowSeconds: number; callerKey?: CallerKey };

const bodyWithEmailSchema = z.object({ email: z.string().toLowerCase() });

export type RateLimitPolicies = ReturnType<typeof createRateLimitPolicies>;

/** A limiter is shared by every route that uses it. It counts per user, or per IP while nobody is signed in. */
export function createRateLimiter({ limit, windowSeconds, callerKey = getUserOrIp }: RateLimitPolicy): RequestHandler {
  return rateLimit({
    limit,
    windowMs: windowSeconds * 1000,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: callerKey,
    handler: (_request, _response, next) => {
      next(new AppError(429, 'request.rate_limited'));
    },
  });
}

/** Policies of security.md §2. The maximum is a setting; the library fixes the window at start, so it stays here (D-71). */
export function createRateLimitPolicies(settings: SettingsService) {
  return {
    auth: createRateLimiter({
      limit: () => settings.get('rate_limit.auth.max'),
      windowSeconds: 15 * 60,
      callerKey: getIpAndEmail,
    }),
    ai: createRateLimiter({ limit: () => settings.get('rate_limit.ai.max'), windowSeconds: 60 }),
    uploads: createRateLimiter({ limit: () => settings.get('rate_limit.uploads.max'), windowSeconds: 60 }),
    writes: createRateLimiter({ limit: () => settings.get('rate_limit.writes.max'), windowSeconds: 60 }),
    reads: createRateLimiter({ limit: () => settings.get('rate_limit.reads.max'), windowSeconds: 60 }),
    admin: createRateLimiter({ limit: () => settings.get('rate_limit.admin.max'), windowSeconds: 60 }),
    default: createRateLimiter({ limit: () => settings.get('rate_limit.default.max'), windowSeconds: 60 }),
  };
}

/** Runs a limiter as one step of `defineRoute`; rejects when the limit is reached. */
export async function applyRateLimit(limiter: RequestHandler, request: Request, response: Response): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    void limiter(request, response, (error?: unknown) => {
      if (error instanceof Error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

/** `resolveActor` leaves the user in `response.locals`. */
function getUserOrIp(request: Request, response: Response): string {
  return response.locals.userId ?? getIp(request);
}

function getIpAndEmail(request: Request): string {
  const body = bodyWithEmailSchema.safeParse(request.body);

  return `${getIp(request)} ${body.data?.email ?? ''}`;
}

/** Groups the addresses of one IPv6 network, which a single person can have. */
function getIp(request: Request): string {
  return ipKeyGenerator(request.ip ?? '');
}
