import type { z } from 'zod';

import { AiProviderError } from './ai-provider-error.ts';

type ProviderRequest<Response> = {
  url: string;
  headers: Record<string, string>;
  body: object;
  timeoutMs: number;
  responseSchema: z.ZodType<Response>;
};

/** Sends one JSON request to a provider and checks the shape of its response. */
export async function postToProvider<Response>(request: ProviderRequest<Response>): Promise<Response> {
  const { status, body } = await sendRequest(request);

  if (status !== 200) {
    throw new AiProviderError(`http_${status.toString()}`, status >= 500);
  }

  const parsedResponse = request.responseSchema.safeParse(body);

  if (!parsedResponse.success) {
    throw new AiProviderError('unexpected_response', true);
  }

  return parsedResponse.data;
}

async function sendRequest<Response>({
  url,
  headers,
  body,
  timeoutMs,
}: ProviderRequest<Response>): Promise<{ status: number; body: unknown }> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });

    return { status: response.status, body: response.ok ? await response.json() : undefined };
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new AiProviderError('unexpected_response', true);
    }

    const isTimeout = error instanceof DOMException && error.name === 'TimeoutError';

    throw new AiProviderError(isTimeout ? 'timeout' : 'network', true);
  }
}
