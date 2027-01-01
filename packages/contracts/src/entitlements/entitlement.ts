import { z } from 'zod';

export const featureKeySchema = z.enum([
  'daily_stages',
  'speaking_minutes',
  'placement_retake',
  'advanced_stats',
  'streak_freezes_max',
]);

export type FeatureKey = z.infer<typeof featureKeySchema>;

/** What a learner's plan gives of a feature, and how much they have used (KB 12 §3). */
export const entitlementSchema = z.object({
  feature: featureKeySchema,
  type: z.enum(['boolean', 'quota']),
  enabled: z.boolean(),
  /** Null is unlimited. */
  limit: z.int().nullable(),
  /** Use in the current period. Null for what is not counted: a yes or no, or a maximum to hold. */
  used: z.int().nullable(),
  renewsAt: z.iso.datetime().nullable(),
});

export type Entitlement = z.infer<typeof entitlementSchema>;

export const entitlementsSchema = z.array(entitlementSchema);
