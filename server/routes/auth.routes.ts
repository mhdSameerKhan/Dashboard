import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as authController from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  profileSchema,
  changePasswordSchema,
} from '../validators/auth.validators.js';

const router = Router();

/** Slows down anyone who tries many passwords. */
const attempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in a few minutes.' },
});

router.post('/register', attempts, validate(registerSchema), authController.register);
router.post('/login', attempts, validate(loginSchema), authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/logout', authController.logout);

router.get('/me', authenticate, authController.getMe);
router.patch('/me', authenticate, validate(profileSchema), authController.updateMe);
router.post(
  '/change-password',
  attempts,
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

router.post(
  '/forgot-password',
  attempts,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);
router.post(
  '/reset-password/:token',
  attempts,
  validate(resetPasswordSchema),
  authController.resetPassword
);

export default router;
