import type { Entitlement, FeatureKey } from '@unblock/contracts/entitlements/entitlement';

import type { AppDependencies, DatabaseExecutor } from '@/dependencies';
import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';
import { entitlementRequired, quotaExceeded } from '@/shared/errors/app-error';
import { toUserLocalDate } from '@/shared/time/to-user-local-date';

import { PlanFeaturesRepository } from './repositories/plan-features.repository.ts';
import { UsageCountersRepository } from './repositories/usage-counters.repository.ts';
import { findUsagePeriod, type UsagePeriod } from './rules/find-usage-period.ts';

type PlanEntitlement = Pick<Entitlement, 'feature' | 'type' | 'enabled' | 'limit'> & {
  /** Null for what is not counted. */
  usagePeriod: UsagePeriod | null;
};

/** What each learner can use and how much of it is left (KB 12 §5). */
export class EntitlementsService {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database' | 'clock'>) {}

  async list(userId: string): Promise<Entitlement[]> {
    const { database } = this.dependencies;
    const planEntitlements = await this.listPlanEntitlements(userId, database);
    const periodStarts = planEntitlements.flatMap(({ usagePeriod }) => usagePeriod?.startDate ?? []);
    const counters = await new UsageCountersRepository(database).listByPeriodStart(userId, periodStarts);

    return planEntitlements.map(({ usagePeriod, ...entitlement }) => {
      const counter = counters.find(
        ({ featureKey, periodStart }) => featureKey === entitlement.feature && periodStart === usagePeriod?.startDate,
      );

      return {
        ...entitlement,
        used: usagePeriod ? (counter?.used ?? 0) : null,
        renewsAt: usagePeriod?.renewsAt?.toISOString() ?? null,
      };
    });
  }

  /** Whether the plan includes the feature with room for `amount` more. Only `consume` counts a use. */
  async check(userId: string, feature: FeatureKey, amount = 1): Promise<boolean> {
    const entitlement = findFeature(await this.list(userId), feature);

    return entitlement.enabled && hasRoomFor(entitlement, amount);
  }

  /** Throws when the plan does not include the feature or nothing of it is left. */
  async assert(userId: string, feature: FeatureKey): Promise<void> {
    const entitlement = findFeature(await this.list(userId), feature);

    if (!entitlement.enabled) {
      throw entitlementRequired(feature);
    }

    if (!hasRoomFor(entitlement, 1)) {
      throw quotaExceeded(feature, entitlement.renewsAt);
    }
  }

  /** Counts a use, or throws without counting it when it does not fit. */
  async consume(
    userId: string,
    feature: FeatureKey,
    amount: number,
    tx: DatabaseExecutor = this.dependencies.database,
  ): Promise<void> {
    const { enabled, limit, usagePeriod } = findFeature(await this.listPlanEntitlements(userId, tx), feature);

    if (!enabled) {
      throw entitlementRequired(feature);
    }

    if (!usagePeriod) {
      throw new Error(`The use of "${feature}" is not counted`);
    }

    const wasAdded = await new UsageCountersRepository(tx).addWithinLimit({
      userId,
      featureKey: feature,
      periodStart: usagePeriod.startDate,
      amount,
      limit,
    });

    if (!wasAdded) {
      throw quotaExceeded(feature, usagePeriod.renewsAt?.toISOString() ?? null);
    }
  }

  private async listPlanEntitlements(userId: string, executor: DatabaseExecutor): Promise<PlanEntitlement[]> {
    const timezone = await new UserProfilesRepository(executor).findTimezone(userId);

    if (!timezone) {
      throw new Error('The user has no profile');
    }

    const today = toUserLocalDate(this.dependencies.clock.now(), timezone);
    // KB 12 §1: everyone has this plan. With billing, the plan of the active subscription goes here
    const rows = await new PlanFeaturesRepository(executor).listByPlan('free');

    return rows.map(({ feature, planFeature }) => ({
      feature: feature.key,
      type: feature.type,
      enabled: planFeature?.enabled ?? false,
      limit: planFeature?.limitValue ?? null,
      usagePeriod: planFeature?.period ? findUsagePeriod(planFeature.period, today, timezone) : null,
    }));
  }
}

function hasRoomFor({ limit, used }: Entitlement, amount: number): boolean {
  return limit === null || (used ?? 0) + amount <= limit;
}

function findFeature<Found extends { feature: FeatureKey }>(entitlements: Found[], feature: FeatureKey): Found {
  const found = entitlements.find((entitlement) => entitlement.feature === feature);

  if (!found) {
    throw new Error(`Feature "${feature}" is missing in the catalog`);
  }

  return found;
}
