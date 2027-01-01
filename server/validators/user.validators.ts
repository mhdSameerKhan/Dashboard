import Joi from 'joi';
import { USER_ROLES } from '../constants/index.js';

const name = Joi.string().trim().min(1).max(50);
const email = Joi.string().email().lowercase().trim();
const role = Joi.string().valid(...Object.values(USER_ROLES));
const password = Joi.string().min(8).max(128);

export const createUserSchema = Joi.object({
  firstName: name.required(),
  lastName: name.required(),
  email: email.required(),
  password: password.required(),
  role: role.required(),
});

export const updateUserSchema = Joi.object({
  firstName: name,
  lastName: name,
  email,
  role,
  isActive: Joi.boolean(),
}).min(1);

export const resetUserPasswordSchema = Joi.object({ password: password.required() });
