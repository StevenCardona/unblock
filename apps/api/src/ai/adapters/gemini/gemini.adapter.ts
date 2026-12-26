import { z } from 'zod';

import type { AiAdapter, StructuredGenerationRequest, StructuredGenerationResponse } from '@/ai/adapters/ai-adapter';
import { postToProvider } from '@/ai/adapters/post-to-provider';

const interactionsUrl = 'https://generativelanguage.googleapis.com/v1beta/interactions';

const interactionSchema = z.object({
  steps: z.array(
    z.object({
      type: z.string(),
      content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional(),
    }),
  ),
  usage: z.object({
    total_input_tokens: z.int(),
    total_output_tokens: z.int(),
    total_thought_tokens: z.int().default(0),
  }),
});

/** Gemini through its Interactions API, without storing the request on Google's side. */
export class GeminiAdapter implements AiAdapter {
  constructor(private readonly apiKey: string) {}

  async generateStructured(request: StructuredGenerationRequest): Promise<StructuredGenerationResponse> {
    const { steps, usage } = await postToProvider({
      url: interactionsUrl,
      headers: { 'x-goog-api-key': this.apiKey, 'api-revision': '2026-05-20' },
      body: {
        model: request.model,
        input: request.prompt,
        store: false,
        response_format: { type: 'text', mime_type: 'application/json', schema: request.outputSchema },
        generation_config: {
          temperature: request.temperature,
          max_output_tokens: request.maxOutputTokens,
          thinking_level: request.reasoningEffort,
        },
      },
      timeoutMs: request.timeoutMs,
      responseSchema: interactionSchema,
    });
    const outputParts = steps.filter((step) => step.type === 'model_output').flatMap((step) => step.content ?? []);

    return {
      outputText: outputParts.map((part) => part.text ?? '').join(''),
      inputTokens: usage.total_input_tokens,
      outputTokens: usage.total_output_tokens + usage.total_thought_tokens,
    };
  }
}
