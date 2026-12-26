import { aiRoutes } from '@unblock/db/schema/ai/ai-routes';
import { prompts } from '@unblock/db/schema/ai/prompts';
import { seedDatabase } from '@unblock/db/seeds/seed-database';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it } from 'vitest';

import { createTestDatabase, type TestDatabase } from '@/testing/create-test-database';

import { capabilityRegistry, type CapabilityName } from './capabilities/capability-registry.ts';
import { AiRoutesRepository } from './routing/ai-routes.repository.ts';

let testDatabase: TestDatabase;

beforeAll(async () => {
  testDatabase = await createTestDatabase();
  await seedDatabase(testDatabase.database);
});

afterAll(async () => {
  await testDatabase.pglite.close();
});

it('has a valid route for every capability and no other', async () => {
  const { database } = testDatabase;
  const capabilities = Object.keys(capabilityRegistry) as CapabilityName[];
  const routes = await database.select().from(aiRoutes);

  expect(routes.map((route) => route.capability).toSorted()).toEqual(capabilities.toSorted());
  for (const capability of capabilities) {
    await expect(new AiRoutesRepository(database).findEnabled(capability)).resolves.toBeDefined();
  }
});

it('changes nothing when it runs twice and keeps what an admin decided', async () => {
  const { database } = testDatabase;
  const evaluatePrompt = eq(prompts.key, 'answer.evaluate');
  const adminId = '0198f2a4-7c1e-7b52-9d57-2f1f5f7b6a10';
  await database.update(prompts).set({ isActive: false }).where(evaluatePrompt);
  await database.insert(prompts).values({
    key: 'answer.evaluate',
    version: 2,
    text: 'Second version',
    outputSchemaKey: 'answer.evaluate',
    suggestedModel: 'some-model',
    isActive: true,
    createdBy: adminId,
  });
  await database
    .update(aiRoutes)
    .set({ model: 'chosen-model', updatedBy: adminId })
    .where(eq(aiRoutes.capability, 'answer.evaluate'));
  const readRows = async () => [
    await database.select().from(aiRoutes).orderBy(aiRoutes.capability),
    await database.select().from(prompts).orderBy(prompts.key, prompts.version),
  ];
  const rowsBefore = await readRows();

  await seedDatabase(database);

  expect(await readRows()).toEqual(rowsBefore);
  const [activePrompt] = await database
    .select()
    .from(prompts)
    .where(and(evaluatePrompt, eq(prompts.isActive, true)));
  expect(activePrompt?.version).toBe(2);
});
