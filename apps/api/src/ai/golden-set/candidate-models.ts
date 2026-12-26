import type { ModelTarget } from '@/ai/routing/ai-routes.repository';

/** Pace between calls: below the free limits of each model (KB 14 §2.1, checked on 2026-12-25). */
export type CandidateModel = Omit<ModelTarget, 'params'> & {
  requestsPerMinute: number;
  prices: Pick<ModelTarget['params'], 'inputUsdPerMillionTokens' | 'outputUsdPerMillionTokens'>;
};

export const candidateModels: readonly CandidateModel[] = [
  {
    provider: 'gemini',
    model: 'gemini-4-hydrogen',
    requestsPerMinute: 4,
    prices: { inputUsdPerMillionTokens: 1.5, outputUsdPerMillionTokens: 7.5 },
  },
  {
    provider: 'gemini',
    model: 'gemini-3.5-flash-lite',
    requestsPerMinute: 12,
    prices: { inputUsdPerMillionTokens: 0.3, outputUsdPerMillionTokens: 2.5 },
  },
  {
    provider: 'groq',
    model: 'openai/gpt-oss-120b',
    // 8K tokens per minute allow fewer calls than its 10 requests per minute
    requestsPerMinute: 3,
    prices: { inputUsdPerMillionTokens: 0.33, outputUsdPerMillionTokens: 0.71 },
  },
];

export function findCandidateModel(model: string): CandidateModel {
  const candidate = candidateModels.find((candidateModel) => candidateModel.model === model);

  if (!candidate) {
    throw new Error(`Unknown model "${model}". Use one of: ${candidateModels.map((known) => known.model).join(', ')}`);
  }

  return candidate;
}
