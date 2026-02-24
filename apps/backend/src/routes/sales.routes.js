import { Router } from 'express';
import { createSale } from '../controllers/sales.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import { cancelSale } from '../controllers/sales.controller.js';

const router = Router();

/**
 * Crear venta
 * Roles permitidos: admin, cashier
 */
router.post(
  '/',
  authMiddleware,
  authorize('admin', 'cashier'),
  createSale
);

export default router;


router.post(
  '/:id/cancel',
  authMiddleware,
  authorize('admin'),
  cancelSale
);

router.patch(
  "/:id/cancel",
  authMiddleware,
  cancelSale
);
