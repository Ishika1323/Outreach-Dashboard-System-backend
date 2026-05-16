import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';
import { sendError } from '../utils/helpers';
import { ZodError } from 'zod';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error(`${err.name}: ${err.message}\n${err.stack}`);

  if (err instanceof ZodError) {
    return sendError(res, 'Validation error', 400, err.errors);
  }

  if (err.name === 'UnauthorizedError') {
    return sendError(res, 'Unauthorized', 401);
  }

  return sendError(res, 'Internal Server Error', 500);
};

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  sendError(res, `Route not found: ${req.originalUrl}`, 404);
};
