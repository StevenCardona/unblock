import { setTimeout as wait } from 'node:timers/promises';

import type { Database } from '@unblock/db/client';

import type { AdapterRegistry } from '@/ai/adapters/adapter-registry';
import { callModel, type ModelCallResult } from '@/ai/call-model';
import {
  capabilityRegistry,
  type CapabilityInput,
  type CapabilityName,
  type CapabilityOutput,
} from '@/ai/capabilities/capability-registry';
import { PromptsRepository } from '@/ai/prompts/prompts.repository';
import { renderPrompt } from '@/ai/prompts/render-prompt';
import { AiRoutesRepository } from '@/ai/routing/ai-routes.repository';

import type { CandidateModel } from './candidate-models.ts';

type CandidateRun<Name extends CapabilityName> = {
  capability: Name;
  inputs: CapabilityInput<Name>[];
  candidate: CandidateModel;
  /** Without it, the active version. */
  promptVersion: number | undefined;
};

type RunDependencies = { adapters: AdapterRegistry; database: Database };

/**
 * Calls one model once per input, below its limits and with the params of the current route.
 * No retries: they would hide its real failure rate and spend its daily quota.
 */
export async function runCandidate<Name extends CapabilityName>(
  { capability: name, inputs, candidate, promptVersion }: CandidateRun<Name>,
  { adapters, database }: RunDependencies,
): Promise<ModelCallResult<CapabilityOutput<Name>>[]> {
  const capability = capabilityRegistry[name];
  const prompts = new PromptsRepository(database);
  const route = await new AiRoutesRepository(database).findEnabled(name);

  if (!route) {
    throw new Error(`Capability "${name}" has no enabled route`);
  }

  const target = {
    provider: candidate.provider,
    model: candidate.model,
    params: { ...route.main.params, ...candidate.prices },
  };
  const results: ModelCallResult<CapabilityOutput<Name>>[] = [];

  for (const rawInput of inputs) {
    const input = capability.inputSchema.parse(rawInput);
    const promptKey = capability.selectPromptKey(input);
    const prompt = await (promptVersion === undefined
      ? prompts.findActive(promptKey)
      : prompts.findVersion(promptKey, promptVersion));

    if (!prompt) {
      throw new Error(`Prompt "${promptKey}" does not have that version`);
    }

    if (results.length > 0) {
      await wait(60_000 / candidate.requestsPerMinute);
    }

    const result = await callModel({
      adapter: adapters[candidate.provider],
      target,
      prompt: renderPrompt(prompt.text, capability.buildPromptVariables(input)),
      outputSchema: capability.buildOutputSchema(input),
    });

    results.push(result);

    const { outcome, metrics } = result;
    const reason = outcome.status === 'ok' ? 'ok' : outcome.errorCode;

    process.stderr.write(
      `${results.length.toString()}/${inputs.length.toString()} ${reason} ${metrics.latencyMs.toString()} ms\n`,
    );
  }

  return results;
}
