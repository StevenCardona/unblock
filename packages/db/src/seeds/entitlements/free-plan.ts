import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { features, type NewFeature } from '@unblock/db/schema/entitlements/features';
import { planFeatures, type NewPlanFeature } from '@unblock/db/schema/entitlements/plan-features';
import { plans } from '@unblock/db/schema/entitlements/plans';

const freePlanKey = 'free';

// KB 12 §4
const featureSeeds: readonly Pick<NewFeature, 'key' | 'type' | 'description'>[] = [
  { key: 'daily_stages', type: 'quota', description: 'Stages of the path per day' },
  { key: 'speaking_minutes', type: 'quota', description: 'Minutes of graded spoken answers per day' },
  { key: 'placement_retake', type: 'quota', description: 'Retakes of the placement test per month' },
  { key: 'advanced_stats', type: 'boolean', description: 'Detailed statistics in the profile' },
  { key: 'streak_freezes_max', type: 'quota', description: 'Streak freezes a learner can hold' },
];

// KB 12 §4: the plan of the MVP includes everything
const freePlanSeeds: readonly NewPlanFeature[] = [
  freeFeatureSeed('daily_stages', null, 'day'),
  freeFeatureSeed('speaking_minutes', null, 'day'),
  freeFeatureSeed('placement_retake', null, 'month'),
  freeFeatureSeed('advanced_stats', null, null),
  freeFeatureSeed('streak_freezes_max', 2, null),
];

/** Inserts or refreshes the plan `free` and its features. A limit that an admin edited is not touched. */
export async function seedFreePlan(database: DatabaseExecutor): Promise<void> {
  await database.insert(plans).values({ key: freePlanKey, name: 'Free' }).onConflictDoNothing({ target: plans.key });
  await database
    .insert(features)
    .values([...featureSeeds])
    .onConflictDoUpdate({
      target: features.key,
      set: { type: sql`excluded.type`, description: sql`excluded.description`, updatedAt: sql`now()` },
      setWhere: sql`(${features.type}, ${features.description})
        is distinct from (excluded.type, excluded.description)`,
    });
  await database
    .insert(planFeatures)
    .values([...freePlanSeeds])
    .onConflictDoUpdate({
      target: [planFeatures.planKey, planFeatures.featureKey],
      set: {
        enabled: sql`excluded.enabled`,
        limitValue: sql`excluded.limit_value`,
        period: sql`excluded.period`,
        updatedAt: sql`now()`,
      },
      setWhere: sql`${planFeatures.updatedBy} is null
        and (${planFeatures.enabled}, ${planFeatures.limitValue}, ${planFeatures.period})
          is distinct from (excluded.enabled, excluded.limit_value, excluded.period)`,
    });
}

function freeFeatureSeed(
  featureKey: NewPlanFeature['featureKey'],
  limitValue: number | null,
  period: 'day' | 'month' | 'lifetime' | null,
): NewPlanFeature {
  return { planKey: freePlanKey, featureKey, enabled: true, limitValue, period };
}
