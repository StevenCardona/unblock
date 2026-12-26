import { parseArgs } from 'node:util';

import { createDatabase } from '@unblock/db/client';

import { createAdapterRegistry } from '@/ai/adapters/adapter-registry';
import { readEnvOrExit } from '@/env';

import { findCandidateModel } from './candidate-models.ts';
import { loadWriteTaskCases, type GoldenWriteTask } from './golden-cases.ts';
import { combineCriteria, summariseErrors, summariseUsage } from './golden-set-metrics.ts';
import { levelDescriptions } from './level-descriptions.ts';
import { runCandidate } from './run-candidate.ts';
import { writeTaskRubric, writingErrorCategories } from './write-task-rubric.ts';

/** pnpm --filter @unblock/api ai:evaluate -- --model <model> [--prompt-version <n>] */
async function runGoldenSet(): Promise<void> {
  const { values } = parseArgs({
    args: process.argv.slice(2).filter((argument) => argument !== '--'),
    options: { model: { type: 'string', default: '' }, 'prompt-version': { type: 'string' } },
  });
  const candidate = findCandidateModel(values.model);
  const promptVersion = values['prompt-version'] === undefined ? undefined : Number(values['prompt-version']);
  const cases = (await loadWriteTaskCases()).flatMap((task) =>
    task.answers.map((answer) => ({ ...answer, input: buildInput(task, answer.text) })),
  );

  if (cases.some(({ humanScore }) => humanScore === null)) {
    throw new Error('Some golden cases have no human score yet');
  }

  const env = readEnvOrExit();
  const { database, closeDatabase } = createDatabase(env.DATABASE_URL, () => undefined);
  const results = await runCandidate(
    {
      capability: 'answer.evaluate',
      inputs: cases.map(({ input }) => input),
      candidate,
      promptVersion,
    },
    { adapters: createAdapterRegistry(env), database },
  ).finally(closeDatabase);
  const rows = cases.map(({ id, humanScore }, index) => {
    const outcome = results[index]?.outcome;

    return {
      id,
      humanScore: humanScore ?? 0,
      aiScore: outcome?.status === 'ok' ? combineCriteria(outcome.output.criteria, writeTaskRubric) : undefined,
      problem: outcome?.status === 'ok' ? '' : outcome?.errorCode,
    };
  });
  const scoredCases = rows.filter((row): row is typeof row & { aiScore: number } => row.aiScore !== undefined);
  const answeredCalls = results.filter(({ outcome }) => outcome.status !== 'error').map(({ metrics }) => metrics);
  const invalidOutputs = results.filter(({ outcome }) => outcome.status === 'invalid_output').length;
  const report = {
    model: candidate.model,
    date: new Date().toISOString(),
    rows,
    ...summariseErrors(scoredCases),
    invalidOutputRate: invalidOutputs / answeredCalls.length,
    providerErrors: results.length - answeredCalls.length,
    ...summariseUsage(answeredCalls),
  };

  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

function buildInput(task: GoldenWriteTask, learnerAnswer: string) {
  const { sublevelLabel, level, channel, brief, requiredPoints, minWords, maxWords } = task;

  return {
    sublevelLabel,
    levelDescription: levelDescriptions[level],
    task: { channel, brief, requiredPoints, minWords, maxWords },
    learnerAnswer,
    rubric: writeTaskRubric,
    errorCategories: writingErrorCategories,
    feedbackLanguage: 'es' as const,
  };
}

await runGoldenSet();
