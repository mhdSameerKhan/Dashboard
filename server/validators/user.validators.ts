import Joi from 'joi';
import { USER_ROLES } from '../constants/index.js';

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const passwordMessage = 'Password must be at least 8 characters and contain uppercase, lowercase, number, and special character';

export const createUserSchema = Joi.object({
  body: Joi.object({
    firstName: Joi.string().required().max(50).trim(),
    lastName: Joi.string().required().max(50).trim(),
    email: Joi.string().required().email().lowercase().trim(),
    password: Joi.string().required().pattern(passwordPattern).messages({
      'string.pattern.base': passwordMessage,
    }),
    role: Joi.string().valid(...Object.values(USER_ROLES)).required(),
    isActive: Joi.boolean().optional(),
  }),
});

export const updateUserSchema = Joi.object({
  body: Joi.object({
    firstName: Joi.string().max(50).trim(),
    lastName: Joi.string().max(50).trim(),
    email: Joi.string().email().lowercase().trim(),
    role: Joi.string().valid(...Object.values(USER_ROLES)),
    isActive: Joi.boolean(),
  }).min(1), // Require at least one field to be updated
});

export const resetUserPasswordSchema = Joi.object({
  body: Joi.object({
    password: Joi.string().required().pattern(passwordPattern).messages({
      'string.pattern.base': passwordMessage,
    }),
  }),
});
