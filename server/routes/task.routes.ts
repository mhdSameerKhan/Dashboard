import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import * as schemas from '../validators/record.validators.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission('tasks:view'), taskController.getTasks);
router.post(
  '/',
  requirePermission('tasks:create'),
  validate(schemas.createTaskSchema),
  taskController.createTask
);
router.patch(
  '/:id',
  requirePermission('tasks:edit'),
  validate(schemas.updateTaskSchema),
  taskController.updateTask
);
router.delete('/:id', requirePermission('tasks:delete'), taskController.deleteTask);

export default router;
