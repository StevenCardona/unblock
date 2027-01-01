import { seasonMapSchema } from '@unblock/contracts/curriculum/season-map';
import { worldSchema } from '@unblock/contracts/curriculum/world';
import { users } from '@unblock/db/schema/auth/users';
import { canDoStatements } from '@unblock/db/schema/curriculum/can-do-statements';
import { errorCategories } from '@unblock/db/schema/curriculum/error-categories';
import { roleScenarios } from '@unblock/db/schema/curriculum/role-scenarios';
import { seasons } from '@unblock/db/schema/curriculum/seasons';
import { stages } from '@unblock/db/schema/curriculum/stages';
import { tips } from '@unblock/db/schema/curriculum/tips';
import { worldGuides } from '@unblock/db/schema/curriculum/world-guides';
import { worlds } from '@unblock/db/schema/curriculum/worlds';
import { onboardingOptions } from '@unblock/db/schema/onboarding/onboarding-options';
import { userProfiles, type NewUserProfile } from '@unblock/db/schema/profile/user-profiles';
import { seedDatabase } from '@unblock/db/seeds/seed-database';
import { eq, inArray } from 'drizzle-orm';
import type { Express } from 'express';
import supertest from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { buildApp } from '@/app';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { createTestSession } from '@/testing/create-test-session';
import { testEnv } from '@/testing/test-env';

const email = 'ana@example.com';
const afterOnboarding: Partial<NewUserProfile> = {
  onboardingCompletedAt: new Date('2026-01-15T12:00:00Z'),
  initialSublevels: { L: 5, S: 2, R: 5, W: 5 },
  goals: ['interviews'],
  contexts: ['client_meetings'],
  uiLanguage: 'es',
};

let dependencies: TestDependencies;
let app: Express;
let browser: Awaited<ReturnType<typeof createTestSession>>;

beforeAll(async () => {
  dependencies = await createTestDependencies();
  app = buildApp(dependencies, testEnv);
  browser = await createTestSession(app, dependencies.emailSender, email);
});

beforeEach(async () => {
  await updateProfile(afterOnboarding);
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

async function updateProfile(change: Partial<NewUserProfile>): Promise<void> {
  const learner = dependencies.database.select({ id: users.id }).from(users).where(eq(users.email, email));

  await dependencies.database.update(userProfiles).set(change).where(inArray(userProfiles.userId, learner));
}

describe.each(['/api/map', '/api/worlds/first-day'])('GET %s', (path) => {
  it('answers 401 without a session', async () => {
    expect((await supertest(app).get(path)).status).toBe(401);
  });

  it('answers 403 before the onboarding ends', async () => {
    await updateProfile({ onboardingCompletedAt: null });

    const response = await browser.get(path);

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ code: 'onboarding.required' });
  });
});

describe('GET /api/map', () => {
  it('gives the 10 worlds of the season in the order of the learner, all locked', async () => {
    const seasonMap = seasonMapSchema.parse((await browser.get('/api/map').expect(200)).body);

    expect(seasonMap).toMatchObject({ cefrLevel: 'A2', isExploreMode: true });
    expect(seasonMap.worlds).toHaveLength(10);
    expect(seasonMap.worlds.slice(0, 4).map(({ key }) => key)).toEqual([
      'first-day',
      'client-meeting',
      'job-interview',
      'daily-standup',
    ]);
    expect(new Set(seasonMap.worlds.map(({ lockReason }) => lockReason))).toEqual(new Set(['explore_mode']));
  });

  it('shows B1 to a learner above the last season with content', async () => {
    await updateProfile({ initialSublevels: { L: 13, S: 13, R: 13, W: 13 } });

    expect((await browser.get('/api/map').expect(200)).body).toMatchObject({ cefrLevel: 'B1' });
  });
});

describe('GET /api/worlds/:worldKey', () => {
  it('gives the guide, 5 stages and the final challenge, all locked', async () => {
    const world = worldSchema.parse((await browser.get('/api/worlds/job-interview').expect(200)).body);

    expect(world).toMatchObject({
      name: 'Job Interview',
      cefrLevel: 'A2',
      position: 3,
      worldsCount: 10,
      lockReason: 'explore_mode',
      guide: { name: 'Omar', jobRole: 'Recruiter' },
    });
    expect(world.guide.introLine).toMatch(/^Hola, soy Omar/);
    expect(world.stages.map(({ isFinalChallenge }) => isFinalChallenge)).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
    ]);
    expect(new Set(world.stages.map(({ lockReason }) => lockReason))).toEqual(new Set(['explore_mode']));
  });

  it('speaks the language of the learner', async () => {
    await updateProfile({ uiLanguage: 'en' });

    const world = worldSchema.parse((await browser.get('/api/worlds/job-interview').expect(200)).body);

    expect(world.guide.introLine).toMatch(/^Hi, I'm Omar/);
    expect(world.stages[0]?.title).toBe('Tell me about yourself');
  });

  it('answers 404 for a world that does not exist', async () => {
    const response = await browser.get('/api/worlds/space-trip');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ code: 'curriculum.world_not_found' });
  });
});

describe('curriculum seeds', () => {
  it('have a statement for each world, skill and sublevel from A1 to B1, and each one is in a stage', async () => {
    const statements = await dependencies.database.select().from(canDoStatements);
    const savedStages = await dependencies.database.select().from(stages);

    expect(statements).toHaveLength(10 * 4 * 9);
    expect(savedStages).toHaveLength(3 * 10 * 6);
    expect(new Set(savedStages.flatMap(({ canDoKeys }) => canDoKeys))).toEqual(
      new Set(statements.map(({ key }) => key)),
    );
  });

  it('have one scenario for each role of the onboarding in each world', async () => {
    const roles = await dependencies.database
      .select()
      .from(onboardingOptions)
      .where(eq(onboardingOptions.questionKey, 'role'));
    const guides = await dependencies.database.select().from(worldGuides);
    const scenarios = await dependencies.database.select().from(roleScenarios);

    expect(scenarios.map(({ key }) => key).toSorted()).toEqual(
      guides.flatMap(({ themeKey }) => roles.map(({ value }) => `${themeKey}.${value}`)).toSorted(),
    );
  });

  it('change nothing the second time, and keep what an admin edited', async () => {
    const { database } = dependencies;
    const editedTip = { textEs: 'Editado', updatedBy: '0192f0c0-0000-7000-8000-000000000000' };
    await database.update(tips).set(editedTip).where(eq(tips.key, 'incidents.1'));
    const readCurriculum = () =>
      Promise.all(
        [seasons, worlds, worldGuides, stages, canDoStatements, roleScenarios, tips, errorCategories].map((table) =>
          database.select().from(table),
        ),
      );
    const before = await readCurriculum();

    await seedDatabase(database);

    expect(await readCurriculum()).toEqual(before);
  });
});
