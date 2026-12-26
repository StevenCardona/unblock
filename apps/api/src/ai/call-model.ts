import { z } from 'zod';

import type { AiAdapter } from './adapters/ai-adapter.ts';
import { AiProviderError } from './adapters/ai-provider-error.ts';
import type { ModelTarget } from './routing/ai-routes.repository.ts';
import { estimateCostUsd } from './usage/estimate-cost-usd.ts';

type ModelCallOutcome<Output> =
  | { status: 'ok'; output: Output }
  | { status: 'invalid_output'; errorCode: string; isRetryable: true }
  | { status: 'error'; errorCode: string; isRetryable: boolean };

export type ModelCallMetrics = {
  inputTokens: number;
  outputTokens: number;
  costUsdEstimate: number;
  latencyMs: number;
};

export type ModelCallResult<Output> = { outcome: ModelCallOutcome<Output>; metrics: ModelCallMetrics };

type ModelCall<Output> = {
  adapter: AiAdapter;
  target: ModelTarget;
  prompt: string;
  outputSchema: z.ZodType<Output>;
};

/** One call to one model, measured and with its output validated. A provider failure is a result, not an exception. */
export async function callModel<Output>(call: ModelCall<Output>): Promise<ModelCallResult<Output>> {
  const { model, params } = call.target;
  const { inputUsdPerMillionTokens, outputUsdPerMillionTokens, reasoningEffort, ...limits } = params;
  const startedAt = performance.now();

  try {
    const { outputText, ...usage } = await call.adapter.generateStructured({
      model,
      prompt: call.prompt,
      outputSchema: buildJsonSchema(call.outputSchema),
      reasoningEffort,
      ...limits,
    });

    return {
      outcome: parseOutput(outputText, call.outputSchema),
      metrics: {
        ...usage,
        costUsdEstimate: estimateCostUsd(usage, { inputUsdPerMillionTokens, outputUsdPerMillionTokens }),
        latencyMs: millisecondsSince(startedAt),
      },
    };
  } catch (error) {
    if (!(error instanceof AiProviderError)) {
      throw error;
    }

    return {
      outcome: { status: 'error', errorCode: error.code, isRetryable: error.isRetryable },
      metrics: { inputTokens: 0, outputTokens: 0, costUsdEstimate: 0, latencyMs: millisecondsSince(startedAt) },
    };
  }
}

function buildJsonSchema(outputSchema: z.ZodType): Record<string, unknown> {
  const jsonSchema = Object.entries(z.toJSONSchema(outputSchema));

  // Providers take the schema itself, not the name of its dialect
  return Object.fromEntries(jsonSchema.filter(([key]) => key !== '$schema'));
}

function parseOutput<Output>(outputText: string, outputSchema: z.ZodType<Output>): ModelCallOutcome<Output> {
  const output = outputSchema.safeParse(parseJson(outputText));

  if (!output.success) {
    // The path of the first problem is enough to find it; the content is never stored
    const path = output.error.issues[0]?.path.join('.') ?? '';

    return { status: 'invalid_output', errorCode: `invalid_output:${path}`, isRetryable: true };
  }

  return { status: 'ok', output: output.data };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function millisecondsSince(startedAt: number): number {
  return Math.round(performance.now() - startedAt);
}
