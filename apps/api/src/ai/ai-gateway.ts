import type { Database } from '@unblock/db/client';

import { AppError } from '@/shared/errors/app-error';
import type { SettingsService } from '@/shared/settings/settings.service';
import type { Clock } from '@/shared/time/clock';

import type { AdapterRegistry } from './adapters/adapter-registry.ts';
import { callModel } from './call-model.ts';
import {
  capabilityRegistry,
  type CapabilityInput,
  type CapabilityName,
  type CapabilityOutput,
} from './capabilities/capability-registry.ts';
import { PromptsRepository, type StoredPrompt } from './prompts/prompts.repository.ts';
import { renderPrompt } from './prompts/render-prompt.ts';
import { AiRoutesRepository, type AiRoute, type ModelTarget } from './routing/ai-routes.repository.ts';
import { AiCallsRepository } from './usage/ai-calls.repository.ts';
import { checkAiUsageLimits } from './usage/check-ai-usage-limits.ts';

// KB 14 §3: the main model gets two retries; the fallback answers or the run fails
const mainCalls = 3;
const fallbackCalls = 1;

type AiGatewayDependencies = {
  database: Database;
  settings: SettingsService;
  clock: Clock;
  adapters: AdapterRegistry;
};

/** `userId` is null for system calls: they are recorded but have no limit. */
type RunContext = { userId: string | null };

type RunResult<Name extends CapabilityName> = {
  output: CapabilityOutput<Name>;
  /** Exercises and attempts store the prompt version that produced them. */
  promptId: string;
};

/** The only door to AI: every feature calls `run` with a capability (gateway.md §3). */
export class AiGateway {
  private readonly aiCalls: AiCallsRepository;
  private readonly aiRoutes: AiRoutesRepository;
  private readonly prompts: PromptsRepository;

  constructor(private readonly dependencies: AiGatewayDependencies) {
    this.aiCalls = new AiCallsRepository(dependencies.database);
    this.aiRoutes = new AiRoutesRepository(dependencies.database);
    this.prompts = new PromptsRepository(dependencies.database);
  }

  async run<Name extends CapabilityName>(
    name: Name,
    input: CapabilityInput<Name>,
    { userId }: RunContext,
  ): Promise<RunResult<Name>> {
    const capability = capabilityRegistry[name];
    const validInput = capability.inputSchema.parse(input);

    if (userId !== null) {
      await checkAiUsageLimits(
        { userId, capability: name, limit: capability.usageLimit, now: this.dependencies.clock.now() },
        { aiCalls: this.aiCalls, settings: this.dependencies.settings },
      );
    }

    const route = await this.findRoute(name);
    const prompt = await this.findPrompt(capability.selectPromptKey(validInput));
    const promptText = renderPrompt(prompt.text, capability.buildPromptVariables(validInput));
    const outputSchema = capability.buildOutputSchema(validInput);
    let attempt = 0;

    for (const { target, maximumCalls, isFallback } of listTargets(route)) {
      for (let call = 0; call < maximumCalls; call += 1) {
        attempt += 1;

        const adapter = this.dependencies.adapters[target.provider];
        const { outcome, metrics } = await callModel({ adapter, target, prompt: promptText, outputSchema });

        await this.aiCalls.insert({
          capability: name,
          provider: target.provider,
          model: target.model,
          promptId: prompt.id,
          userId,
          attempt,
          isFallback,
          status: outcome.status,
          errorCode: outcome.status === 'ok' ? null : outcome.errorCode,
          ...metrics,
          createdAt: this.dependencies.clock.now(),
        });

        if (outcome.status === 'ok') {
          return { output: outcome.output, promptId: prompt.id };
        }

        if (!outcome.isRetryable) {
          break;
        }
      }
    }

    throw new AppError(503, 'ai.unavailable');
  }

  private async findRoute(name: CapabilityName): Promise<AiRoute> {
    const route = await this.aiRoutes.findEnabled(name);

    if (!route) {
      throw new AppError(503, 'ai.unavailable');
    }

    return route;
  }

  private async findPrompt(key: string): Promise<StoredPrompt> {
    const prompt = await this.prompts.findActive(key);

    if (!prompt) {
      throw new Error(`Prompt "${key}" has no active version`);
    }

    return prompt;
  }
}

type RouteStep = { target: ModelTarget; maximumCalls: number; isFallback: boolean };

function listTargets({ main, fallback }: AiRoute): RouteStep[] {
  const mainStep = { target: main, maximumCalls: mainCalls, isFallback: false };

  return fallback ? [mainStep, { target: fallback, maximumCalls: fallbackCalls, isFallback: true }] : [mainStep];
}
