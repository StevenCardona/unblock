import { expect, it } from 'vitest';

import { readAvatarAnswer, toAvatarAnswer } from './avatar-answer.ts';
import { defaultAvatarConfig } from './avatar.ts';

const answer = toAvatarAnswer(defaultAvatarConfig);

it('reads back the character that it wrote', () => {
  expect(answer).toContain('hairStyle:bob');
  expect(readAvatarAnswer(answer)).toEqual(defaultAvatarConfig);
});

it.each([
  ['a missing piece', answer.slice(1)],
  ['a repeated piece', [...answer, 'hairStyle:short']],
  ['an unknown piece', [...answer, 'wings:big']],
  ['an unknown option', [...answer.filter((value) => value !== 'hairStyle:bob'), 'hairStyle:mohawk']],
])('refuses %s', (_case, values) => {
  expect(readAvatarAnswer(values)).toBeUndefined();
});
