import type { NextFunction, Request, Response } from 'express';

import { notFound } from '@/shared/errors/app-error';

export function notFoundHandler(_request: Request, _response: Response, next: NextFunction): void {
  next(notFound('route.not_found'));
}
