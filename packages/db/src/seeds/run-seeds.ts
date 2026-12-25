import { runOnDevDatabase } from '../scripts/run-on-dev-database.ts';
import { seedAppSettings } from './settings/app-settings.ts';

await runOnDevDatabase('db:seed', (database) =>
  database.transaction(async (tx) => {
    await seedAppSettings(tx);
  }),
);
