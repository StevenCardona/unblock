import { z } from 'zod';

/** Both carry the `feature` in `meta`. The second one adds `renewsAt`, null when its use never starts again. */
export const entitlementErrorCodeSchema = z.enum(['entitlement.required', 'entitlement.quota_exceeded']);

export type EntitlementErrorCode = z.infer<typeof entitlementErrorCodeSchema>;
