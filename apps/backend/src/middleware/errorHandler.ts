import { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors';
import { logger } from '../utils/logger';
import { ZodError } from 'zod';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    logger.warn(`[${err.name}] ${err.message}`);
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  if (err instanceof ZodError) {
    logger.warn(`[Validation Error] ${err.message}`);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: err.errors,
    });
  }

  // Handle mongoose unique constraint error if needed later
  if ((err as any).code === 11000) {
    logger.warn(`[Duplicate Key Error] ${err.message}`);
    return res.status(409).json({
      success: false,
      message: 'Duplicate value entered',
    });
  }

  logger.error(err, `[Unhandled Error] ${err.message}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};
