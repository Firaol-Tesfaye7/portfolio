import type { ErrorRequestHandler, RequestHandler } from 'express';
import type { ApiError } from '@portfolio/shared';

const body = (code: string, message: string): ApiError => ({ error: { code, message } });

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json(body('NOT_FOUND', 'Resource not found'));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  const status = Number(err?.status);
  if (status >= 400 && status < 500) {
    res.status(status).json(body('BAD_REQUEST', 'The request could not be processed'));
    return;
  }
  console.error(err);
  res.status(500).json(body('INTERNAL_ERROR', 'Something went wrong'));
};
