import { describe, expect, it } from 'vitest';

import { combineCriteria, percentile, summariseErrors, summariseUsage } from './golden-set-metrics.ts';
import { writeTaskRubric } from './write-task-rubric.ts';

describe('combineCriteria', () => {
  it('applies the weights of KB 14 §4 and rounds to a multiple of 5', () => {
    const criteria = { task: 90, grammar: 60, vocabulary: 70, coherence: 80, register: 100 };

    // 27 + 15 + 14 + 12 + 10 = 78
    expect(combineCriteria(criteria, writeTaskRubric)).toBe(80);
  });

  it('keeps the ends of the scale', () => {
    const everyCriterion = (score: number) => Object.fromEntries(writeTaskRubric.map(({ key }) => [key, score]));

    expect(combineCriteria(everyCriterion(0), writeTaskRubric)).toBe(0);
    expect(combineCriteria(everyCriterion(100), writeTaskRubric)).toBe(100);
  });
});

describe('summariseErrors', () => {
  it('returns the mean and the largest distance to the reference score', () => {
    const cases = [
      { referenceScore: 80, aiScore: 70 },
      { referenceScore: 50, aiScore: 55 },
      { referenceScore: 90, aiScore: 90 },
    ];

    expect(summariseErrors(cases)).toEqual({ meanAbsoluteError: 5, maximumError: 10 });
  });
});

describe('percentile', () => {
  it('returns a measured value', () => {
    const values = Array.from({ length: 20 }, (_, index) => 20 - index);

    expect([percentile(values, 50), percentile(values, 95), percentile([7], 95)]).toEqual([10, 19, 7]);
  });
});

describe('summariseUsage', () => {
  it('gives the cost of one thousand calls', () => {
    const usage = { inputTokens: 1, outputTokens: 1 };
    const calls = [
      { ...usage, latencyMs: 100, costUsdEstimate: 0.001 },
      { ...usage, latencyMs: 300, costUsdEstimate: 0.003 },
    ];

    expect(summariseUsage(calls)).toEqual({ latencyP50Ms: 100, latencyP95Ms: 300, usdPerThousandCalls: 2 });
  });
});
