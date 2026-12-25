import type { AppDependencies } from '@/dependencies';
import { createLogger } from '@/shared/logger';

export function createTestDependencies(): AppDependencies {
  return {
    logger: createLogger('silent'),
    serverState: { isDraining: false },
  };
}
