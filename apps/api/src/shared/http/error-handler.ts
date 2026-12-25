import type { Problem } from '@unblock/contracts/common/problem';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

import { AppError } from '@/shared/errors/app-error';

import { readRequestId } from './request-id.ts';

/** Shape of the errors Express and its body parser throw for a bad request. */
const clientHttpErrorSchema = z.object({ status: z.int().min(400).max(499) });

/** The one place that turns an error into a response (http.md §6). */
export function errorHandler(error: unknown, request: Request, response: Response, next: NextFunction): void {
  if (response.headersSent) {
    next(error);
    return;
  }

  const appError = toAppError(error);

  if (appError.code === 'server.unexpected') {
    request.log.error({ err: error }, 'unexpected error');
  }

  const problem: Problem = {
    status: appError.status,
    code: appError.code,
    ...appError.details,
    requestId: readRequestId(response),
  };

  response.status(appError.status).json(problem);
}

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  const clientHttpError = clientHttpErrorSchema.safeParse(error);

  if (!clientHttpError.success) {
    return new AppError(500, 'server.unexpected');
  }
  if (clientHttpError.data.status === 413) {
    return new AppError(413, 'request.too_large');
  }

  return new AppError(400, 'request.invalid');
}
