import type { Request, RequestHandler, Response } from 'express';
import { rateLimit } from 'express-rate-limit';

import { AppError } from '@/shared/errors/app-error';

type RateLimitPolicy = { limit: number; windowSeconds: number };

/** A limiter counts per IP and is shared by every route that uses it. */
export function createRateLimiter({ limit, windowSeconds }: RateLimitPolicy): RequestHandler {
  return rateLimit({
    limit,
    windowMs: windowSeconds * 1000,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, _response, next) => {
      next(new AppError(429, 'request.rate_limited'));
    },
  });
}

/** Policies of security.md §2. */
export const rateLimitPolicies = {
  auth: createRateLimiter({ limit: 10, windowSeconds: 15 * 60 }),
  ai: createRateLimiter({ limit: 10, windowSeconds: 60 }),
  uploads: createRateLimiter({ limit: 30, windowSeconds: 60 }),
  writes: createRateLimiter({ limit: 120, windowSeconds: 60 }),
  reads: createRateLimiter({ limit: 600, windowSeconds: 60 }),
  admin: createRateLimiter({ limit: 300, windowSeconds: 60 }),
  default: createRateLimiter({ limit: 1200, windowSeconds: 60 }),
};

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
