import { parseArgs } from 'node:util';

import { createDatabase } from '@unblock/db/client';

import { createAdapterRegistry } from '@/ai/adapters/adapter-registry';
import { readEnvOrExit } from '@/env';

import { findCandidateModel } from './candidate-models.ts';
import { loadExerciseSamples } from './exercise-samples.ts';
import { summariseUsage } from './golden-set-metrics.ts';
import { runCandidate } from './run-candidate.ts';

/** pnpm --filter @unblock/api ai:sample-exercises -- --model <model>. A person reviews the exercises it prints. */
async function generateExerciseSamples(): Promise<void> {
  const { values } = parseArgs({
    args: process.argv.slice(2).filter((argument) => argument !== '--'),
    options: { model: { type: 'string', default: '' } },
  });
  const candidate = findCandidateModel(values.model);
  const inputs = await loadExerciseSamples();
  const env = readEnvOrExit();
  const { database, closeDatabase } = createDatabase(env.DATABASE_URL, () => undefined);
  const results = await runCandidate(
    { capability: 'exercise.generate', inputs, candidate, promptVersion: undefined },
    { adapters: createAdapterRegistry(env), database },
  ).finally(closeDatabase);
  const report = {
    model: candidate.model,
    date: new Date().toISOString(),
    exercises: results.map(({ outcome }, index) => ({
      type: inputs[index]?.type,
      sublevelLabel: inputs[index]?.sublevelLabel,
      ...outcome,
    })),
    ...summariseUsage(results.filter(({ outcome }) => outcome.status !== 'error').map(({ metrics }) => metrics)),
  };

  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

await generateExerciseSamples();
