import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import * as schemas from '../validators/record.validators.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission('orders:view'), orderController.getOrders);
router.post(
  '/',
  requirePermission('orders:create'),
  validate(schemas.createOrderSchema),
  orderController.createOrder
);
router.patch(
  '/:id',
  requirePermission('orders:edit'),
  validate(schemas.updateOrderSchema),
  orderController.updateOrder
);
router.delete('/:id', requirePermission('orders:delete'), orderController.deleteOrder);

export default router;
