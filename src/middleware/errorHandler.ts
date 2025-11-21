import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppErrors';
import { getErrorMessage } from '../utils/errorHelpers';

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code,
      ...(err instanceof Error && err.stack && process.env.NODE_ENV === 'development'
        ? { stack: err.stack }
        : {}),
    });
  }

  return res.status(500).json({
    success: false,
    error: getErrorMessage(err) || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};

export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
