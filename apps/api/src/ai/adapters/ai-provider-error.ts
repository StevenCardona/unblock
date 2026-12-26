/** A failed call to a provider. It carries only a code: the provider's text can repeat what a learner wrote. */
export class AiProviderError extends Error {
  readonly code: string;
  /** False when the same request would fail again (bad request, bad key, no quota left). */
  readonly isRetryable: boolean;

  constructor(code: string, isRetryable: boolean) {
    super(`AI provider call failed: ${code}`);
    this.name = 'AiProviderError';
    this.code = code;
    this.isRetryable = isRetryable;
  }
}
