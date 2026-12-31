import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';

/**
 * The endpoints of Better Auth that exist for a client; any other one answers 404. Adding one here means its rules were
 * checked: some of them would skip the code or the consents.
 */
export function createAuthRouter({ auth, rateLimitPolicies }: AppDependencies): Router {
  const router = Router();
  const endpoints = [
    { method: 'post', path: '/sign-up/email', rateLimit: rateLimitPolicies.auth },
    { method: 'post', path: '/email-otp/send-verification-otp', rateLimit: rateLimitPolicies.auth },
    { method: 'post', path: '/email-otp/verify-email', rateLimit: rateLimitPolicies.auth },
    { method: 'post', path: '/sign-in/email', rateLimit: rateLimitPolicies.auth },
    // They carry no email, so `auth` would count a whole office as one person. The lockout protects them
    { method: 'post', path: '/two-factor/send-otp', rateLimit: rateLimitPolicies.writes },
    { method: 'post', path: '/two-factor/verify-otp', rateLimit: rateLimitPolicies.writes },
    { method: 'post', path: '/email-otp/request-password-reset', rateLimit: rateLimitPolicies.auth },
    { method: 'post', path: '/email-otp/reset-password', rateLimit: rateLimitPolicies.auth },
    { method: 'post', path: '/sign-out', rateLimit: rateLimitPolicies.writes },
    { method: 'get', path: '/get-session', rateLimit: rateLimitPolicies.reads },
  ] as const;

  for (const { method, path, rateLimit } of endpoints) {
    router[method](`/api/auth${path}`, rateLimit, (request, response) => auth.handle(request, response));
  }

  return router;
}
