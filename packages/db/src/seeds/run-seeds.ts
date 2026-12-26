import { runOnDevDatabase } from '../scripts/run-on-dev-database.ts';
import { seedDatabase } from './seed-database.ts';

await runOnDevDatabase('db:seed', (database) => database.transaction((tx) => seedDatabase(tx)));
