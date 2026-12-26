import type { Env } from '@/env';

import type { AiAdapter } from './ai-adapter.ts';
import { FakeAdapter } from './fake/fake.adapter.ts';
import { GeminiAdapter } from './gemini/gemini.adapter.ts';
import { GroqAdapter } from './groq/groq.adapter.ts';

export const aiProviders = ['gemini', 'groq'] as const;

export type AiProvider = (typeof aiProviders)[number];

export type AdapterRegistry = Record<AiProvider, AiAdapter>;

/** With AI_FAKE=true the routes stay the same, but no request leaves the process. */
export function createAdapterRegistry(env: Env): AdapterRegistry {
  if (env.AI_FAKE === 'true') {
    const fakeAdapter = new FakeAdapter();

    return { gemini: fakeAdapter, groq: fakeAdapter };
  }

  return { gemini: new GeminiAdapter(env.GEMINI_API_KEY), groq: new GroqAdapter(env.GROQ_API_KEY) };
}
