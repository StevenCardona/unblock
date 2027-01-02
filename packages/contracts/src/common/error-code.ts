import { z } from 'zod';

import type { AdminErrorCode } from '../admin/errors.ts';
import type { AiErrorCode } from '../ai/errors.ts';
import type { CurriculumErrorCode } from '../curriculum/errors.ts';
import type { EntitlementErrorCode } from '../entitlements/errors.ts';
import type { OnboardingErrorCode } from '../onboarding/errors.ts';
import type { PrivacyErrorCode } from '../privacy/errors.ts';

/** Error codes any endpoint can return. Each module adds its own codes in its `errors.ts`. */
export const globalErrorCodeSchema = z.enum([
  'request.invalid',
  'auth.unauthenticated',
  'auth.forbidden',
  /** The session of the panel has not passed the authenticator app. */
  'auth.two_factor_required',
  'account.blocked',
  'route.not_found',
  'request.too_large',
  'request.rate_limited',
  'server.unexpected',
  'server.unavailable',
]);

export type GlobalErrorCode = z.infer<typeof globalErrorCodeSchema>;

/** Every code the API can answer with. A module adds the type of its own codes here. */
export type ErrorCode =
  | GlobalErrorCode
  | AdminErrorCode
  | AiErrorCode
  | CurriculumErrorCode
  | EntitlementErrorCode
  | OnboardingErrorCode
  | PrivacyErrorCode;
