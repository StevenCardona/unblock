import type { AiAdapter, StructuredGenerationRequest, StructuredGenerationResponse } from '@/ai/adapters/ai-adapter';

import { buildFakeValue } from './build-fake-value.ts';

/** Answers with invented valid content, for tests and for working without keys (AI_FAKE=true). */
export class FakeAdapter implements AiAdapter {
  generateStructured({ prompt, outputSchema }: StructuredGenerationRequest): Promise<StructuredGenerationResponse> {
    const output = buildFakeValue(outputSchema, prompt);

    return Promise.resolve({ outputText: JSON.stringify(output), inputTokens: 0, outputTokens: 0 });
  }
}
