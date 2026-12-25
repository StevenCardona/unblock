import { Client } from 'pg';

/** The Neon `dev` server: the only one that migrations and seeds may write to (D-70). */
const devDatabaseHost = 'ep-odd-queen-boq0vhzr.c-11.us-east-2.aws.neon.tech';

/** Returns DATABASE_DIRECT_URL, or throws when it points anywhere but the dev server. Never shows the URL. */
export function readDevDatabaseUrl(environment: NodeJS.ProcessEnv): string {
  const url = environment['DATABASE_DIRECT_URL'];

  if (!url) {
    throw new Error('DATABASE_DIRECT_URL is missing');
  }

  const host = readConnectionHost(url);

  if (host !== devDatabaseHost) {
    throw new Error(`Refused: ${host} is not the Neon dev server (${devDatabaseHost})`);
  }

  return url;
}

/** Asks the driver, because parts of the URL such as `?host=` change where it really connects. */
function readConnectionHost(url: string): string {
  try {
    return new Client({ connectionString: url }).host;
  } catch {
    throw new Error('DATABASE_DIRECT_URL is not a valid connection URL');
  }
}
