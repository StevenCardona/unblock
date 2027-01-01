import { expect, it } from 'vitest';

import { projectAnswers } from './project-answers.ts';

it('fills only the columns of the answered questions', () => {
  const answers = { daily_minutes: ['10'], reminder_time: ['19:30'] };

  expect(projectAnswers(answers)).toEqual({ dailyMinutes: 10, reminderTime: '19:30' });
});

it('keeps every choice of a multiple question and empties a skipped one', () => {
  const answers = { goals: ['remote_job', 'interviews'], stack: [], target_reason: [], target_date: [] };

  expect(projectAnswers(answers)).toEqual({
    goals: ['remote_job', 'interviews'],
    stack: [],
    targetReason: null,
    targetDate: null,
  });
});

it('leaves out of the profile what only the answers keep', () => {
  expect(projectAnswers({ about_me: ['I work with React.'], self_level_listening: ['3'] })).toEqual({});
});
