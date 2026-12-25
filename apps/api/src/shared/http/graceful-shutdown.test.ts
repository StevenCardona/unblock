import { once } from 'node:events';
import type { Server } from 'node:http';
import { connect, type AddressInfo } from 'node:net';

import express from 'express';
import { describe, expect, it } from 'vitest';

import { errorHandler } from './error-handler.ts';
import { drainServer, rejectWhileDraining, type ServerState } from './graceful-shutdown.ts';

const request = 'GET /slow HTTP/1.1\r\nHost: localhost\r\n\r\n';

/** A real server whose only route answers when the test says so. */
async function startSlowServer() {
  const serverState: ServerState = { isDraining: false };
  const requestStarted = Promise.withResolvers<undefined>();
  const requestReleased = Promise.withResolvers<undefined>();
  const app = express();

  app.use(rejectWhileDraining(serverState));
  app.get('/slow', async (_request, response) => {
    requestStarted.resolve(undefined);
    await requestReleased.promise;
    response.json({ finished: true });
  });
  app.use(errorHandler);

  const server: Server = app.listen(0);
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;

  return { server, serverState, port, requestStarted, requestReleased };
}

describe('drainServer', () => {
  it('finishes the request in flight, answers 503 on its connection and refuses new ones', async () => {
    const { server, serverState, port, requestStarted, requestReleased } = await startSlowServer();
    const socket = connect(port, '127.0.0.1');
    let received = '';
    socket.on('data', (chunk) => {
      received += chunk.toString();
    });
    const socketClosed = once(socket, 'close');
    socket.write(request);
    await requestStarted.promise;

    const drained = drainServer(server, serverState, 5000);
    socket.write(request);
    const [connectionError] = (await once(connect(port, '127.0.0.1'), 'error')) as [NodeJS.ErrnoException];
    requestReleased.resolve(undefined);
    await drained;
    await socketClosed;

    expect(connectionError.code).toBe('ECONNREFUSED');
    expect(received).toContain('{"finished":true}');
    expect(received).toContain('HTTP/1.1 503');
    expect(received).toContain('server.unavailable');
  });

  it('closes a request that outlives the timeout', async () => {
    const { server, serverState, port, requestStarted } = await startSlowServer();
    const socket = connect(port, '127.0.0.1');
    socket.on('error', () => undefined);
    socket.write(request);
    await requestStarted.promise;

    await drainServer(server, serverState, 50);

    expect(server.listening).toBe(false);
  });
});
