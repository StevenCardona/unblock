import { afterEach, describe, expect, it, vi } from 'vitest';

import type { StructuredGenerationRequest } from './ai-adapter.ts';
import { GeminiAdapter } from './gemini/gemini.adapter.ts';
import { GroqAdapter } from './groq/groq.adapter.ts';

const request: StructuredGenerationRequest = {
  model: 'some-model',
  prompt: 'Grade this',
  outputSchema: { type: 'object' },
  temperature: 0.2,
  maxOutputTokens: 1000,
  reasoningEffort: 'low',
  timeoutMs: 5000,
};

// Recorded on 2026-12-25, without ids and signatures
const geminiResponse = {
  status: 'completed',
  usage: { total_tokens: 109, total_input_tokens: 39, total_output_tokens: 70, total_thought_tokens: 0 },
  steps: [{ type: 'thought' }, { content: [{ text: '{"score": 70}', type: 'text' }], type: 'model_output' }],
  object: 'interaction',
  model: 'gemini-3.5-flash-lite',
};
const groqResponse = {
  object: 'chat.completion',
  model: 'openai/gpt-oss-120b',
  choices: [
    {
      index: 0,
      message: { role: 'assistant', content: '{"score": 60}', reasoning: 'Two errors.' },
      finish_reason: 'stop',
    },
  ],
  usage: { prompt_tokens: 212, completion_tokens: 146, completion_tokens_details: { reasoning_tokens: 68 } },
};

function stubFetch(answer: () => Promise<Response>) {
  const fetchStub = vi.fn<typeof fetch>(answer);
  vi.stubGlobal('fetch', fetchStub);

  return {
    readSentRequest: () => {
      const [url, init] = fetchStub.mock.calls[0] ?? [];

      return { url, headers: init?.headers, body: JSON.parse(init?.body as string) as unknown };
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('GeminiAdapter', () => {
  it('asks for JSON without storage and reads the answer', async () => {
    const { readSentRequest } = stubFetch(() => Promise.resolve(Response.json(geminiResponse)));

    const response = await new GeminiAdapter('test-key').generateStructured(request);

    expect(response).toEqual({ outputText: '{"score": 70}', inputTokens: 39, outputTokens: 70 });
    expect(readSentRequest()).toMatchObject({
      url: 'https://generativelanguage.googleapis.com/v1beta/interactions',
      headers: { 'x-goog-api-key': 'test-key' },
      body: {
        store: false,
        response_format: { mime_type: 'application/json', schema: { type: 'object' } },
        generation_config: { temperature: 0.2, max_output_tokens: 1000, thinking_level: 'low' },
      },
    });
  });

  it('counts the thinking tokens as output', async () => {
    const usage = { ...geminiResponse.usage, total_thought_tokens: 30 };
    stubFetch(() => Promise.resolve(Response.json({ ...geminiResponse, usage })));

    const response = await new GeminiAdapter('test-key').generateStructured(request);

    expect(response.outputTokens).toBe(100);
  });
});

describe('GroqAdapter', () => {
  it('asks for a strict schema and reads the answer', async () => {
    const { readSentRequest } = stubFetch(() => Promise.resolve(Response.json(groqResponse)));

    const response = await new GroqAdapter('test-key').generateStructured(request);

    expect(response).toEqual({ outputText: '{"score": 60}', inputTokens: 212, outputTokens: 146 });
    expect(readSentRequest()).toMatchObject({
      url: 'https://api.groq.com/openai/v1/chat/completions',
      headers: { authorization: 'Bearer test-key' },
      body: {
        response_format: { type: 'json_schema', json_schema: { strict: true, schema: { type: 'object' } } },
        max_completion_tokens: 1000,
        reasoning_effort: 'low',
      },
    });
  });
});

describe('provider failures', () => {
  it.each([
    ['quota', () => Promise.resolve(new Response('learner text', { status: 429 })), 'http_429', false],
    ['bad request', () => Promise.resolve(new Response('learner text', { status: 400 })), 'http_400', false],
    ['overload', () => Promise.resolve(new Response('learner text', { status: 503 })), 'http_503', true],
    ['body that is not JSON', () => Promise.resolve(new Response('<html>')), 'unexpected_response', true],
    ['unknown shape', () => Promise.resolve(Response.json({})), 'unexpected_response', true],
    ['no connection', () => Promise.reject(new TypeError('fetch failed')), 'network', true],
    ['timeout', () => Promise.reject(new DOMException('Timed out', 'TimeoutError')), 'timeout', true],
  ])('turns %s into a code without provider text', async (_case, answer, code, isRetryable) => {
    stubFetch(answer);

    const call = new GroqAdapter('test-key').generateStructured(request);

    await expect(call).rejects.toMatchObject({ code, isRetryable, message: `AI provider call failed: ${code}` });
  });
});
