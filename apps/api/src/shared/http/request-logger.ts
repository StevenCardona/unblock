import type { Request, RequestHandler, Response } from 'express';
import { pinoHttp } from 'pino-http';

import type { Logger } from '@/shared/logger';
import { serializeError } from '@/shared/serialize-error';

import { assignRequestId } from './request-id.ts';

/** One log line per request: id, method, route pattern, status and duration. Never the URL, headers or body. */
export function createRequestLogger(logger: Logger): RequestHandler {
  return pinoHttp<Request, Response>({
    logger,
    genReqId: assignRequestId,
    quietReqLogger: true,
    // pino-http adds the whole request (URL and headers) and response to the line, and replaces the logger's serializers
    serializers: { req: () => undefined, res: () => undefined, err: serializeError },
    wrapSerializers: false,
    customAttributeKeys: { reqId: 'requestId' },
    customLogLevel: (_request, response) => (response.statusCode >= 500 ? 'error' : 'info'),
    customSuccessMessage: () => 'request completed',
    customErrorMessage: () => 'request failed',
    customSuccessObject: describeRequest,
    customErrorObject: (request, response, _error, logFields: LogFields) =>
      describeRequest(request, response, logFields),
  });
}

type LogFields = { responseTime: number };

function describeRequest(request: Request, response: Response, logFields: LogFields) {
  const matchedRoute = request.route as { path: string } | undefined; // Express types it as any

  return {
    method: request.method,
    route: matchedRoute?.path ?? 'unmatched',
    status: response.statusCode,
    durationMs: logFields.responseTime,
  };
}
