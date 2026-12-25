import { migrate } from 'drizzle-orm/node-postgres/migrator';

import { migrationsFolder } from '../migrations-folder.ts';
import { runOnDevDatabase } from './run-on-dev-database.ts';

await runOnDevDatabase('db:migrate', (database) => migrate(database, { migrationsFolder }));
