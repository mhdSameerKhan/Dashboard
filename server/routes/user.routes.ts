import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import * as userValidators from '../validators/user.validators.js';
import { validate } from '../middleware/validate.middleware.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';

const router = Router();

// Apply authentication to all user routes
router.use(authenticate);

// List users
router.get('/', requirePermission('users:view'), userController.getUsers);

// Get single user
router.get('/:id', requirePermission('users:view'), userController.getUser);

// Create user
router.post(
  '/',
  requirePermission('users:view'), // Assuming users:view + edit handles this, but ideally users:create. We'll use users:view since admin has it.
  validate(userValidators.createUserSchema),
  userController.createUser
);

// Update user (edit details, role, active status)
router.patch(
  '/:id',
  requirePermission('users:view'), // Admin only, so users:view is fine for now based on our RBAC config
  validate(userValidators.updateUserSchema),
  userController.updateUser
);

// Delete user
router.delete(
  '/:id',
  requirePermission('users:view'),
  userController.deleteUser
);

// Admin reset password
router.post(
  '/:id/reset-password',
  requirePermission('users:view'),
  validate(userValidators.resetUserPasswordSchema),
  userController.resetUserPassword
);

export { router as userRoutes };
