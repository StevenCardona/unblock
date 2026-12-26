import { expect, it } from 'vitest';

import { loadExerciseSamples } from './exercise-samples.ts';
import { loadWriteTaskCases } from './golden-cases.ts';

it('has 20 WRITE_TASK answers numbered from 1', async () => {
  const tasks = await loadWriteTaskCases();
  const answerIds = tasks.flatMap((task) => task.answers.map((answer) => answer.id));

  expect(answerIds).toEqual(Array.from({ length: 20 }, (_, index) => index + 1));
});

it('has four valid samples of each exercise type', async () => {
  const samples = await loadExerciseSamples();
  const countByType = Object.groupBy(samples, (sample) => sample.type);

  expect(samples).toHaveLength(12);
  expect(Object.values(countByType).map((group) => group.length)).toEqual([4, 4, 4]);
});
