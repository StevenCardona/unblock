import { aiCalls } from '@unblock/db/schema/ai/ai-calls';
import { aiRoutes } from '@unblock/db/schema/ai/ai-routes';
import { appSettings } from '@unblock/db/schema/settings/app-settings';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { AppDependencies } from '@/dependencies';
import { SettingsService } from '@/shared/settings/settings.service';
import { createTestDependencies } from '@/testing/create-test-dependencies';

import type { AiAdapter, StructuredGenerationRequest } from './adapters/ai-adapter.ts';
import { AiProviderError } from './adapters/ai-provider-error.ts';
import { AiGateway } from './ai-gateway.ts';
import type { AnswerEvaluateInput } from './capabilities/answer-evaluate/answer-evaluate.schemas.ts';
import type { ExerciseGenerateInput } from './capabilities/exercise-generate/exercise-generate.schemas.ts';

const learnerId = '0198f2a4-7c1e-7b52-9d57-2f1f5f7b6a10';

const answerInput: AnswerEvaluateInput = {
  sublevelLabel: 'A2.1',
  levelDescription: 'Give a simple update in the daily.',
  task: {
    channel: 'slack',
    brief: 'Tell your team what you did.',
    requiredPoints: ['One task'],
    minWords: 5,
    maxWords: 40,
  },
  learnerAnswer: 'Yesterday I finish the ticket.',
  rubric: [{ key: 'task', description: 'Answers the task' }],
  errorCategories: ['verb-tense', 'articles'],
  feedbackLanguage: 'es',
};
const validOutput = JSON.stringify({
  strength: 'Se entiende bien.',
  errors: [{ category: 'verb-tense', said: 'finish', correct: 'finished', explanation: 'Es pasado.' }],
  correctedVersion: 'Yesterday I finished the ticket.',
  criteria: { task: 80 },
});

const exerciseBase = {
  sublevelLabel: 'B1.1',
  levelDescription: 'Explain a problem and its cause.',
  role: 'Backend developer',
  worldTitle: 'The daily',
  scenario: 'A deploy failed.',
  objective: 'Understand the cause.',
  targetErrors: ['verb-tense'],
  minWords: 60,
  maxWords: 90,
};

type ScriptedAnswer = string | AiProviderError;

/** Answers with the given script, one entry per call, and remembers every request. */
class ScriptedAdapter implements AiAdapter {
  readonly requests: StructuredGenerationRequest[] = [];

  constructor(private readonly script: ScriptedAnswer[]) {}

  generateStructured(request: StructuredGenerationRequest) {
    const answer = this.script[this.requests.length];
    this.requests.push(request);

    if (answer === undefined || answer instanceof AiProviderError) {
      return Promise.reject(answer ?? new Error('The script has no more answers'));
    }

    return Promise.resolve({ outputText: answer, inputTokens: 1000, outputTokens: 200 });
  }
}

let dependencies: AppDependencies;

beforeAll(async () => {
  dependencies = await createTestDependencies();
});

beforeEach(async () => {
  await dependencies.database.delete(aiCalls);
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

function createScriptedGateway(geminiScript: ScriptedAnswer[], groqScript: ScriptedAnswer[] = []) {
  const gemini = new ScriptedAdapter(geminiScript);
  const groq = new ScriptedAdapter(groqScript);
  const { database, clock } = dependencies;
  const settings = new SettingsService({ database, clock });

  return { gateway: new AiGateway({ database, clock, settings, adapters: { gemini, groq } }), gemini, groq };
}

function listCalls() {
  return dependencies.database.select().from(aiCalls).orderBy(aiCalls.attempt);
}

describe('AiGateway with the fake adapter', () => {
  it('returns a validated evaluation and records the call', async () => {
    const { output, promptId } = await dependencies.ai.run('answer.evaluate', answerInput, { userId: learnerId });

    expect(Object.keys(output.criteria)).toEqual(['task']);
    expect(await listCalls()).toMatchObject([
      { capability: 'answer.evaluate', provider: 'gemini', userId: learnerId, promptId, attempt: 1, status: 'ok' },
    ]);
  });

  it.each<ExerciseGenerateInput>([
    { type: 'READING_COMPREHENSION', ...exerciseBase },
    { type: 'LISTEN_CHOICE', ...exerciseBase, accent: 'British' },
    { type: 'WRITE_TASK', ...exerciseBase },
  ])('generates the same $type for the same input', async (input) => {
    const first = await dependencies.ai.run('exercise.generate', input, { userId: null });
    const second = await dependencies.ai.run('exercise.generate', input, { userId: null });

    expect(second).toEqual(first);
  });
});

describe('AiGateway retries and fallback', () => {
  it('sends the params of the route and estimates the cost', async () => {
    const { gateway, gemini } = createScriptedGateway([validOutput]);

    const { output } = await gateway.run('answer.evaluate', answerInput, { userId: null });

    expect(output.criteria).toEqual({ task: 80 });
    expect(gemini.requests[0]).toMatchObject({ temperature: 0.2, timeoutMs: 30_000, reasoningEffort: 'low' });
    expect(gemini.requests[0]?.outputSchema).toMatchObject({ type: 'object', additionalProperties: false });
    // 1000 × 0.30 + 200 × 2.50, per million tokens
    expect(await listCalls()).toMatchObject([{ costUsdEstimate: 0.0008, inputTokens: 1000, outputTokens: 200 }]);
  });

  it('fails as unavailable after two retries and one fallback call, all recorded', async () => {
    const unknownCategory = validOutput.replace('verb-tense', 'invented');
    const { gateway } = createScriptedGateway(
      ['not json', '{}', unknownCategory],
      [new AiProviderError('http_503', true)],
    );

    const run = gateway.run('answer.evaluate', answerInput, { userId: null });

    await expect(run).rejects.toMatchObject({ status: 503, code: 'ai.unavailable' });
    expect(await listCalls()).toMatchObject([
      { attempt: 1, provider: 'gemini', isFallback: false, status: 'invalid_output' },
      {
        attempt: 2,
        provider: 'gemini',
        isFallback: false,
        status: 'invalid_output',
        errorCode: 'invalid_output:strength',
      },
      { attempt: 3, provider: 'gemini', isFallback: false, errorCode: 'invalid_output:errors.0.category' },
      { attempt: 4, provider: 'groq', isFallback: true, status: 'error', errorCode: 'http_503' },
    ]);
  });

  it('goes straight to the fallback when a retry cannot help', async () => {
    const { gateway } = createScriptedGateway([new AiProviderError('http_429', false)], [validOutput]);

    await gateway.run('answer.evaluate', answerInput, { userId: null });

    expect(await listCalls()).toMatchObject([
      { attempt: 1, provider: 'gemini', status: 'error', errorCode: 'http_429' },
      { attempt: 2, provider: 'groq', isFallback: true, status: 'ok' },
    ]);
  });

  it('does not hide a bug as an unavailable provider', async () => {
    const { gateway } = createScriptedGateway([]);

    await expect(gateway.run('answer.evaluate', answerInput, { userId: null })).rejects.toThrow('no more answers');
  });

  it('is unavailable, without calling a provider, when the route is off', async () => {
    const { gateway, gemini } = createScriptedGateway([validOutput]);
    const evaluateRoute = eq(aiRoutes.capability, 'answer.evaluate');
    await dependencies.database.update(aiRoutes).set({ isEnabled: false }).where(evaluateRoute);

    const run = gateway.run('answer.evaluate', answerInput, { userId: null });

    await expect(run).rejects.toMatchObject({ code: 'ai.unavailable' });
    expect(gemini.requests).toEqual([]);
    await dependencies.database.update(aiRoutes).set({ isEnabled: true }).where(evaluateRoute);
  });
});

describe('AiGateway limits', () => {
  it('refuses a learner over the limit, but not another learner nor a system call', async () => {
    const { database } = dependencies;
    const evaluationLimit = eq(appSettings.key, 'ai.evaluation_calls_per_minute');
    await database.update(appSettings).set({ value: 2 }).where(evaluationLimit);
    const { gateway } = createScriptedGateway(['not json', ...Array<string>(4).fill(validOutput)]);
    const runAs = (userId: string | null) => gateway.run('answer.evaluate', answerInput, { userId });

    // The first run needs a retry: it still counts once
    await runAs(learnerId);
    await runAs(learnerId);

    await expect(runAs(learnerId)).rejects.toMatchObject({ status: 429, code: 'ai.limit_reached' });
    await runAs('0198f2a4-7c1e-7b52-9d57-2f1f5f7b6a11');
    await runAs(null);
    expect(await listCalls()).toHaveLength(5);
    await database.update(appSettings).set({ value: 10 }).where(evaluationLimit);
  });

  it('forgets the calls outside the window', async () => {
    const { gateway } = createScriptedGateway(Array<string>(11).fill(validOutput));
    for (let run = 0; run < 10; run += 1) {
      await gateway.run('answer.evaluate', answerInput, { userId: learnerId });
    }
    const oneMinuteAgo = new Date(dependencies.clock.now().getTime() - 60_000);

    await dependencies.database.update(aiCalls).set({ createdAt: oneMinuteAgo });

    await expect(gateway.run('answer.evaluate', answerInput, { userId: learnerId })).resolves.toBeDefined();
  });
});
