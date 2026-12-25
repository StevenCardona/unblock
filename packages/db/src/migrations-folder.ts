import { fileURLToPath } from 'node:url';

/** Absolute path of the generated SQL, for the migrate script and the test database. */
export const migrationsFolder = fileURLToPath(new URL('../migrations', import.meta.url));
