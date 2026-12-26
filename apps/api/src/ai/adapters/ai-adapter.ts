export type ReasoningEffort = 'low' | 'medium' | 'high';

export type JsonSchema = Record<string, unknown>;

export type StructuredGenerationRequest = {
  model: string;
  prompt: string;
  outputSchema: JsonSchema;
  temperature: number;
  maxOutputTokens: number;
  reasoningEffort: ReasoningEffort | undefined;
  timeoutMs: number;
};

export type StructuredGenerationResponse = {
  /** What the model wrote. It should be JSON, but only the gateway decides if it is valid. */
  outputText: string;
  inputTokens: number;
  /** Includes the reasoning tokens: providers charge them as output. */
  outputTokens: number;
};

/** One provider. It knows operations, not capabilities. */
// The one interface of the API: every provider is a real second implementation (AGENTS.md §1)
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
export interface AiAdapter {
  generateStructured(request: StructuredGenerationRequest): Promise<StructuredGenerationResponse>;
}
