import type { Server } from 'node:http';

import type { RequestHandler } from 'express';

import { AppError } from '@/shared/errors/app-error';

/** Turned on when the process starts to stop. */
export type ServerState = { isDraining: boolean };

/** Answers 503 to requests that arrive on an open connection while the server drains. */
export function rejectWhileDraining(serverState: ServerState): RequestHandler {
  return (_request, response, next) => {
    if (!serverState.isDraining) {
      next();
      return;
    }

    response.setHeader('connection', 'close');
    next(new AppError(503, 'server.unavailable'));
  };
}

/** Refuses new connections and waits for the requests in flight; past the timeout it closes them. */
export async function drainServer(server: Server, serverState: ServerState, timeoutMs: number): Promise<void> {
  serverState.isDraining = true;

  const forceCloseTimer = setTimeout(() => {
    server.closeAllConnections();
  }, timeoutMs);

  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });

  clearTimeout(forceCloseTimer);
}
