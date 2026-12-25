import { z } from 'zod';

/** Error codes any endpoint can return. Each module adds its own codes in its `errors.ts`. */
export const globalErrorCodeSchema = z.enum([
  'request.invalid',
  'auth.unauthenticated',
  'auth.forbidden',
  'account.blocked',
  'route.not_found',
  'request.too_large',
  'request.rate_limited',
  'server.unexpected',
  'server.unavailable',
]);

export type GlobalErrorCode = z.infer<typeof globalErrorCodeSchema>;
