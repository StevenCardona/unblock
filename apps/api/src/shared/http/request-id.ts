import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

import { z } from 'zod';

const requestIdHeader = 'x-request-id';
const requestIdSchema = z.uuid();

/** Reuses the caller's id only when it is a UUID, so no free text reaches the logs. */
export function assignRequestId(request: IncomingMessage, response: ServerResponse): string {
  const receivedId = requestIdSchema.safeParse(request.headers[requestIdHeader]);
  const requestId = receivedId.success ? receivedId.data : randomUUID();

  response.setHeader(requestIdHeader, requestId);

  return requestId;
}

/** The id given to this response by `assignRequestId`. */
export function readRequestId(response: ServerResponse): string {
  return String(response.getHeader(requestIdHeader));
}
