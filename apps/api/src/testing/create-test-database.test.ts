import { appSettings } from '@unblock/db/schema/settings/app-settings';
import { sql } from 'drizzle-orm';
import { expect, it } from 'vitest';

import { createTestDatabase } from './create-test-database.ts';

it('applies the migrations and compares vectors', async () => {
  const { database, pglite } = await createTestDatabase();

  const storedSettings = await database.select().from(appSettings);
  const { rows } = await database.execute(sql`select '[1,2,3]'::vector <-> '[1,2,5]'::vector as distance`);
  await pglite.close();

  expect(storedSettings).toEqual([]);
  expect(rows).toEqual([{ distance: 2 }]);
});
