import type { ErrorCode } from '@unblock/contracts/common/error-code';
import type { Problem } from '@unblock/contracts/common/problem';
import type { FeatureKey } from '@unblock/contracts/entitlements/entitlement';

type AppErrorDetails = Pick<Problem, 'fields' | 'meta'>;

/** An expected failure: the error handler turns it into a problem response. */
export class AppError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly details: AppErrorDetails;

  constructor(status: number, code: ErrorCode, details: AppErrorDetails = {}) {
    super(code);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function validationFailed(code: ErrorCode, fields: NonNullable<Problem['fields']>): AppError {
  return new AppError(400, code, { fields });
}

export function unauthenticated(): AppError {
  return new AppError(401, 'auth.unauthenticated');
}

export function forbidden(code: ErrorCode): AppError {
  return new AppError(403, code);
}

export function conflict(code: ErrorCode): AppError {
  return new AppError(409, code);
}

export function entitlementRequired(feature: FeatureKey): AppError {
  return new AppError(403, 'entitlement.required', { meta: { feature } });
}

export function quotaExceeded(feature: FeatureKey, renewsAt: string | null): AppError {
  return new AppError(403, 'entitlement.quota_exceeded', { meta: { feature, renewsAt } });
}

export function notFound(code: ErrorCode): AppError {
  return new AppError(404, code);
}
