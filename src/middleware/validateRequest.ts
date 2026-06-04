import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

import { ValidationError } from '../utils/appError';

export const validateBody = <T>(schema: ZodType<T>): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      throw new ValidationError(
        result.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message
        }))
      );
    }

    req.body = result.data;
    next();
  };
};
