type TokenUsage = { inputTokens: number; outputTokens: number };
type TokenPrices = { inputUsdPerMillionTokens: number; outputUsdPerMillionTokens: number };

/** What the call costs at the paid tier, even while the free one is used. */
export function estimateCostUsd(usage: TokenUsage, prices: TokenPrices): number {
  const inputCost = usage.inputTokens * prices.inputUsdPerMillionTokens;
  const outputCost = usage.outputTokens * prices.outputUsdPerMillionTokens;

  return (inputCost + outputCost) / 1_000_000;
}
