import { z } from 'zod';

import type { AiAdapter, StructuredGenerationRequest, StructuredGenerationResponse } from '@/ai/adapters/ai-adapter';
import { postToProvider } from '@/ai/adapters/post-to-provider';

const chatCompletionsUrl = 'https://api.groq.com/openai/v1/chat/completions';

const chatCompletionSchema = z.object({
  choices: z.tuple([z.object({ message: z.object({ content: z.string().nullish() }) })], z.unknown()),
  usage: z.object({ prompt_tokens: z.int(), completion_tokens: z.int() }),
});

/** Groq through its OpenAI-compatible API, with the output schema in strict mode. */
export class GroqAdapter implements AiAdapter {
  constructor(private readonly apiKey: string) {}

  async generateStructured(request: StructuredGenerationRequest): Promise<StructuredGenerationResponse> {
    const { choices, usage } = await postToProvider({
      url: chatCompletionsUrl,
      headers: { authorization: `Bearer ${this.apiKey}` },
      body: {
        model: request.model,
        messages: [{ role: 'user', content: request.prompt }],
        response_format: {
          type: 'json_schema',
          json_schema: { name: 'output', strict: true, schema: request.outputSchema },
        },
        temperature: request.temperature,
        max_completion_tokens: request.maxOutputTokens,
        reasoning_effort: request.reasoningEffort,
      },
      timeoutMs: request.timeoutMs,
      responseSchema: chatCompletionSchema,
    });

    return {
      outputText: choices[0].message.content ?? '',
      inputTokens: usage.prompt_tokens,
      outputTokens: usage.completion_tokens,
    };
  }
}
