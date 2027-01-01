import type { Request, Response, NextFunction } from 'express';
import type { ObjectSchema } from 'joi';
import { ApiError } from '../utils/ApiError.js';

// ─── Validation Middleware Factory ─────────────────────────────────────────────
// Validates req.body against a Joi schema.
// On failure, throws ApiError.badRequest with field-level error messages.

export function validate(schema: ObjectSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body ?? {}, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (!error) {
      // Pass on the cleaned values, so unknown fields never reach a service.
      req.body = value;
      return next();
    }

    // Map Joi details → { field: [messages] }
    const errors: Record<string, string[]> = {};
    for (const detail of error.details) {
      const field = detail.path.join('.');
      if (!errors[field]) {
        errors[field] = [];
      }
      errors[field].push(detail.message);
    }

    throw ApiError.badRequest('Validation failed', errors);
  };
}
