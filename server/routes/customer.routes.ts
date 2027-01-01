import { Router } from 'express';
import * as customerController from '../controllers/customer.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import * as schemas from '../validators/record.validators.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission('customers:view'), customerController.getCustomers);
router.post(
  '/',
  requirePermission('customers:create'),
  validate(schemas.createCustomerSchema),
  customerController.createCustomer
);
router.patch(
  '/:id',
  requirePermission('customers:edit'),
  validate(schemas.updateCustomerSchema),
  customerController.updateCustomer
);
router.delete('/:id', requirePermission('customers:delete'), customerController.deleteCustomer);

router.get('/:id', requirePermission('customers:view'), customerController.getCustomer);
router.post(
  '/:id/notes',
  requirePermission('customers:edit'),
  validate(schemas.createNoteSchema),
  customerController.addNote
);

export default router;
