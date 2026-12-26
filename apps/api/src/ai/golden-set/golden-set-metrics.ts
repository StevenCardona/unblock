import type { ModelCallMetrics } from '@/ai/call-model';

type WeightedCriterion = { key: string; weight: number };

export type ScoredCase = { referenceScore: number; aiScore: number };

/** Weighted score of the criteria, rounded to a multiple of 5 (KB 14 §4). */
export function combineCriteria(criteria: Record<string, number>, rubric: readonly WeightedCriterion[]): number {
  const total = rubric.reduce((sum, { key, weight }) => sum + (criteria[key] ?? 0) * weight, 0);

  return Math.round(total / 100 / 5) * 5;
}

export function summariseErrors(cases: readonly ScoredCase[]): { meanAbsoluteError: number; maximumError: number } {
  const errors = cases.map(({ referenceScore, aiScore }) => Math.abs(referenceScore - aiScore));

  return {
    meanAbsoluteError: errors.reduce((sum, error) => sum + error, 0) / errors.length,
    maximumError: Math.max(...errors),
  };
}

/** Nearest-rank percentile: always one of the measured values. */
export function percentile(values: readonly number[], rank: number): number {
  const sortedValues = values.toSorted((first, second) => first - second);

  return sortedValues[Math.ceil((rank / 100) * sortedValues.length) - 1] ?? Number.NaN;
}

export function summariseUsage(calls: readonly ModelCallMetrics[]): {
  latencyP50Ms: number;
  latencyP95Ms: number;
  usdPerThousandCalls: number;
} {
  const latencies = calls.map((call) => call.latencyMs);
  const totalUsd = calls.reduce((sum, call) => sum + call.costUsdEstimate, 0);

  return {
    latencyP50Ms: percentile(latencies, 50),
    latencyP95Ms: percentile(latencies, 95),
    usdPerThousandCalls: (totalUsd / calls.length) * 1000,
  };
}
