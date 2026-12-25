import { buildApp } from '@/app';
import { createAppDependencies } from '@/dependencies';
import { parseEnv, type Env } from '@/env';
import { drainServer } from '@/shared/http/graceful-shutdown';

const shutdownTimeoutMs = 10_000;

const env = readEnvOrExit();
const dependencies = createAppDependencies(env);
const { logger, serverState } = dependencies;
const app = buildApp(dependencies, env);

const server = app.listen(env.API_PORT, (error) => {
  if (error) {
    logger.error({ err: error }, 'api could not start');
    process.exit(1);
  }
  logger.info({ port: env.API_PORT }, 'api listening');
});

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(signal, () => {
    void shutDown(signal);
  });
}

async function shutDown(signal: NodeJS.Signals): Promise<void> {
  logger.info({ signal }, 'api stopping');

  await drainServer(server, serverState, shutdownTimeoutMs);

  logger.info('api stopped');
  process.exit(0);
}

function readEnvOrExit(): Env {
  try {
    return parseEnv(process.env);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Invalid environment';

    process.stderr.write(`${reason}\n`);
    process.exit(1);
  }
}
