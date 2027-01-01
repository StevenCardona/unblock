import { describe, expect, it } from 'vitest';

import { findAnswerProblems } from './find-answer-problems.ts';
import type { OnboardingQuestionResponse } from './onboarding.ts';

type Question = Parameters<typeof findAnswerProblems>[0][number];

const required = { isOptional: false, min: null, max: null, dates: null };
const optional = { ...required, isOptional: true };
const options = ['a', 'b', 'c', 'd'].map((value) => ({ value }));

function question(type: OnboardingQuestionResponse['type'], config: Question['config'] = required): Question {
  return { key: 'question', type, config, options };
}

// KB 03 §2 and §3
describe('findAnswerProblems', () => {
  it.each([
    ['one option', question('single'), ['a']],
    ['options up to the maximum', question('multi', { ...required, max: 3 }), ['a', 'b', 'c']],
    ['a text of the minimum length', question('open', { ...required, min: 2, max: 30 }), ['Jo']],
    ['a date', question('date'), ['1996-03-14']],
    ['a time', question('time'), ['19:30']],
    ['a skipped optional question', question('open', optional), []],
  ])('accepts %s', (_case, answered, values) => {
    expect(findAnswerProblems([answered], { question: values })).toEqual([]);
  });

  it.each([
    ['no answer', question('single'), [], 'required'],
    ['two options of a single choice', question('single'), ['a', 'b'], 'too_big'],
    ['an option that does not exist', question('slider'), ['z'], 'invalid_value'],
    ['more options than the maximum', question('multi', { ...required, max: 3 }), ['a', 'b', 'c', 'd'], 'too_big'],
    ['a short text', question('open', { ...optional, min: 20, max: 600 }), ['Hi'], 'too_small'],
    ['a long text', question('open', { ...required, min: 2, max: 3 }), ['Juana'], 'too_big'],
    ['a date that does not exist', question('date'), ['2001-02-29'], 'invalid_format'],
    ['a time with seconds', question('time'), ['19:30:00'], 'invalid_format'],
  ])('refuses %s', (_case, answered, values, code) => {
    expect(findAnswerProblems([answered], { question: values })).toEqual([{ path: 'question', code }]);
  });

  it('refuses a missing question and one of another step', () => {
    expect(findAnswerProblems([question('single')], { other: ['a'] })).toEqual([
      { path: 'other', code: 'unrecognized_keys' },
      { path: 'question', code: 'required' },
    ]);
  });

  it('asks for every optional question of a step once one of them is answered', () => {
    const questions = [
      { ...question('single', optional), key: 'reason' },
      { ...question('date', optional), key: 'date' },
    ];

    expect(findAnswerProblems(questions, { reason: [], date: [] })).toEqual([]);
    expect(findAnswerProblems(questions, { reason: ['a'], date: [] })).toEqual([{ path: 'date', code: 'required' }]);
  });
});
