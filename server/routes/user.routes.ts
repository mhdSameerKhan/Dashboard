import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import * as schemas from '../validators/user.validators.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission('users:view'), userController.getUsers);
router.get('/:id', requirePermission('users:view'), userController.getUser);
router.post(
  '/',
  requirePermission('users:create'),
  validate(schemas.createUserSchema),
  userController.createUser
);
router.patch(
  '/:id',
  requirePermission('users:edit'),
  validate(schemas.updateUserSchema),
  userController.updateUser
);
router.delete('/:id', requirePermission('users:delete'), userController.deleteUser);
router.post(
  '/:id/reset-password',
  requirePermission('users:edit'),
  validate(schemas.resetUserPasswordSchema),
  userController.resetUserPassword
);

export default router;
