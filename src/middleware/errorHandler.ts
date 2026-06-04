import type { ErrorRequestHandler } from 'express';

import { logger } from '../utils/logger';
import { AppError } from '../utils/appError';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details
    });
    return;
  }

  logger.error('Unhandled request error', err);

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    details: null
  });
};
