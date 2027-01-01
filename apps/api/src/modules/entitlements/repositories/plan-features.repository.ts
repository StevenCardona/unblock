import type { DatabaseExecutor } from '@unblock/db/client';
import { features, type Feature } from '@unblock/db/schema/entitlements/features';
import { planFeatures, type PlanFeature } from '@unblock/db/schema/entitlements/plan-features';
import { and, asc, eq } from 'drizzle-orm';

export class PlanFeaturesRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  /** Every feature of the catalog, with what the plan gives of it. `planFeature` is null when the plan lacks it. */
  async listByPlan(planKey: string): Promise<{ feature: Feature; planFeature: PlanFeature | null }[]> {
    return this.executor
      .select({ feature: features, planFeature: planFeatures })
      .from(features)
      .leftJoin(planFeatures, and(eq(planFeatures.featureKey, features.key), eq(planFeatures.planKey, planKey)))
      .orderBy(asc(features.key));
  }
}
