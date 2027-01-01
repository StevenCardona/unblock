import { defaultAvatarConfig } from '@unblock/contracts/avatar/avatar';
import { toAvatarAnswer } from '@unblock/contracts/avatar/avatar-answer';
import { onboardingSchema, type OnboardingAnswers } from '@unblock/contracts/onboarding/onboarding';
import { users } from '@unblock/db/schema/auth/users';
import { onboardingAnswers } from '@unblock/db/schema/onboarding/onboarding-answers';
import { userProfiles, type UserProfile } from '@unblock/db/schema/profile/user-profiles';
import { eq } from 'drizzle-orm';
import type { Express } from 'express';
import supertest from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { buildApp } from '@/app';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { createTestSession } from '@/testing/create-test-session';
import { testEnv } from '@/testing/test-env';

const now = new Date('2026-01-15T12:00:00Z');

const answersByStep: Record<number, OnboardingAnswers> = {
  1: { display_name: ['Cami'] },
  2: { birth_date: ['1996-03-14'] },
  3: { country: ['CO'] },
  4: { role: ['frontend'] },
  5: { seniority: ['semi_senior'] },
  6: { stack: ['React', 'TypeScript'] },
  7: { goals: ['remote_job', 'interviews'] },
  8: { contexts: ['team_meetings', 'chat'] },
  9: { struggles: ['speaking'] },
  10: { speaking_feeling: ['blocked'] },
  11: {
    self_level_listening: ['3'],
    self_level_speaking: ['1'],
    self_level_reading: ['5'],
    self_level_writing: ['2'],
  },
  12: { target_reason: ['interview'], target_date: ['2026-02-01'] },
  13: { daily_minutes: ['10'], reminder_time: ['19:30'] },
  14: { about_me: ["Hi! I'm Camila, a frontend developer."] },
  15: { avatar: toAvatarAnswer({ ...defaultAvatarConfig, hairStyle: 'curly' }) },
};

let dependencies: TestDependencies;
let app: Express;
let browser: Awaited<ReturnType<typeof createTestSession>>;
let email: string;
let learnerCount = 0;

beforeAll(async () => {
  dependencies = await createTestDependencies({ clock: { now: () => now } });
  app = buildApp(dependencies, testEnv);
});

beforeEach(async () => {
  learnerCount += 1;
  email = `learner-${learnerCount.toString()}@example.com`;
  browser = await createTestSession(app, dependencies.emailSender, email);
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

function saveStep(step: number, answers: OnboardingAnswers | undefined = answersByStep[step]) {
  return browser.put(`/api/onboarding/steps/${step.toString()}`).send({ answers });
}

async function readOnboarding() {
  const response = await browser.get('/api/onboarding').expect(200);

  return onboardingSchema.parse(response.body);
}

async function readProfile(): Promise<UserProfile | undefined> {
  const [row] = await dependencies.database
    .select({ profile: userProfiles })
    .from(userProfiles)
    .innerJoin(users, eq(users.id, userProfiles.userId))
    .where(eq(users.email, email));

  return row?.profile;
}

describe('/api/onboarding', () => {
  it.each([
    ['get', '/api/onboarding'],
    ['put', '/api/onboarding/steps/1'],
    ['post', '/api/onboarding/complete'],
  ] as const)('answers 401 without a session to %s %s', async (method, path) => {
    const response = await supertest(app)[method](path).send({ answers: {} });

    expect(response.status).toBe(401);
  });

  it('starts at the first step, with the name and the country suggested', async () => {
    const { steps, currentStep } = await readOnboarding();

    expect(steps).toHaveLength(15);
    expect(currentStep).toBe(1);
    expect(steps[0]?.title).toBe('¿Cómo quieres que te llamemos?');
    expect(steps[0]?.questions[0]).toMatchObject({ key: 'display_name', answer: null, suggestion: ['Ana'] });
    expect(steps[2]?.questions[0]?.suggestion).toEqual(['CO']);
  });

  it('asks in the language of the learner', async () => {
    const profile = await readProfile();
    await dependencies.database
      .update(userProfiles)
      .set({ uiLanguage: 'en' })
      .where(eq(userProfiles.userId, profile?.userId ?? ''));

    const { steps } = await readOnboarding();

    expect(steps[3]?.title).toBe('What is your role?');
    expect(steps[3]?.questions[0]?.options.at(-1)?.label).toBe('Other');
  });

  it('resumes at the step where the learner left, with the answers kept', async () => {
    for (const step of [1, 2, 3, 4, 5]) {
      await saveStep(step).expect(200);
    }

    const { steps, currentStep } = await readOnboarding();

    expect(currentStep).toBe(6);
    expect(steps[0]?.questions[0]?.answer).toEqual(['Cami']);
  });

  it('keeps the last answer when a step is saved twice', async () => {
    await saveStep(1).expect(200);
    await saveStep(1, { display_name: ['Camila'] }).expect(200);

    expect((await readOnboarding()).steps[0]?.questions[0]?.answer).toEqual(['Camila']);
    expect((await readProfile())?.displayName).toBe('Camila');
  });

  it('offers the tools of the role, and asks again for them when the role changes', async () => {
    await saveStep(4).expect(200);
    await saveStep(6).expect(200);

    const response = await saveStep(4, { role: ['qa'] }).expect(200);

    const [stack] = onboardingSchema.parse(response.body).steps[5]?.questions ?? [];
    expect(stack?.answer).toBeNull();
    expect(stack?.options.map(({ value }) => value)).toContain('Cypress');
    expect(stack?.options.map(({ value }) => value)).not.toContain('React');
    expect((await readProfile())?.stack).toBeNull();
    await saveStep(6).expect(400);
  });

  it.each([
    ['a short name', 1, { display_name: [' C '] }, 'display_name', 'too_small'],
    ['a birth date of the future', 2, { birth_date: ['2026-01-16'] }, 'birth_date', 'too_big'],
    ['an unknown option', 4, { role: ['astronaut'] }, 'role', 'invalid_value'],
    ['four goals', 7, { goals: ['remote_job', 'interviews', 'promotion', 'clients'] }, 'goals', 'too_big'],
    ['a required question without an answer', 9, { struggles: [] }, 'struggles', 'required'],
    [
      'a target date of yesterday',
      12,
      { target_reason: ['trip'], target_date: ['2026-01-14'] },
      'target_date',
      'too_small',
    ],
    [
      'a time that does not exist',
      13,
      { daily_minutes: ['5'], reminder_time: ['25:00'] },
      'reminder_time',
      'invalid_format',
    ],
    ['a character without all its pieces', 15, { avatar: ['hairStyle:curly'] }, 'avatar', 'custom'],
    ['the answer of another step', 1, { display_name: ['Cami'], role: ['qa'] }, 'role', 'unrecognized_keys'],
  ])('refuses %s', async (_case, step, answers, path, code) => {
    const response = await saveStep(step, answers);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'request.invalid', fields: [{ path, code }] });
    expect((await readOnboarding()).currentStep).toBe(1);
  });

  it('answers 404 to a step that does not exist', async () => {
    const response = await saveStep(99, {});

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ code: 'onboarding.step_not_found' });
  });

  it('blocks the account of someone under 18 and asks for its deletion (KB 02 §7)', async () => {
    const response = await saveStep(2, { birth_date: ['2008-01-16'] });

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ code: 'onboarding.underage' });
    expect(await readProfile()).toMatchObject({ accountStatus: 'blocked', deletionRequestedAt: now });
    const nextResponse = await browser.get('/api/onboarding');
    expect(nextResponse.body).toMatchObject({ code: 'account.blocked' });
  });

  it('refuses to end before every step has an answer', async () => {
    await saveStep(1).expect(200);

    const response = await browser.post('/api/onboarding/complete');

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ code: 'onboarding.incomplete' });
    expect((await readProfile())?.onboardingCompletedAt).toBeNull();
  });

  it('projects every answer to the profile and keeps the hypothesis of each skill', async () => {
    for (const step of Object.keys(answersByStep)) {
      await saveStep(Number(step)).expect(200);
    }
    await browser.post('/api/onboarding/complete').expect(204);
    await browser.post('/api/onboarding/complete').expect(204);

    const profile = await readProfile();
    const answers = await dependencies.database
      .select()
      .from(onboardingAnswers)
      .where(eq(onboardingAnswers.userId, profile?.userId ?? ''));
    expect(profile).toMatchObject({
      displayName: 'Cami',
      birthDate: '1996-03-14',
      country: 'CO',
      role: 'frontend',
      seniority: 'semi_senior',
      stack: ['React', 'TypeScript'],
      goals: ['remote_job', 'interviews'],
      contexts: ['team_meetings', 'chat'],
      struggles: ['speaking'],
      speakingFeeling: 'blocked',
      selfLevel: { L: 3, S: 1, R: 5, W: 2 },
      initialSublevels: { L: 8, S: 2, R: 13, W: 5 },
      targetReason: 'interview',
      targetDate: '2026-02-01',
      dailyMinutes: 10,
      reminderTime: '19:30:00',
      onboardingCompletedAt: now,
    });
    expect(answers).toHaveLength(20);
    const avatar = await browser.get('/api/me/avatar').expect(200);
    expect(avatar.body).toEqual({ config: { ...defaultAvatarConfig, hairStyle: 'curly' } });
    const response = await saveStep(1);
    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ code: 'onboarding.completed' });
  });

  it('ends when the optional questions are skipped', async () => {
    const skipped: Record<number, OnboardingAnswers> = {
      6: { stack: [] },
      12: { target_reason: [], target_date: [] },
      14: { about_me: [] },
    };
    for (const step of Object.keys(answersByStep)) {
      await saveStep(Number(step), skipped[Number(step)] ?? answersByStep[Number(step)]).expect(200);
    }

    await browser.post('/api/onboarding/complete').expect(204);
    const response = await browser.get('/api/me');

    expect(response.body).toMatchObject({ profile: { onboardingCompleted: true, displayName: 'Cami' } });
  });
});
