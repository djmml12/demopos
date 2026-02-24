import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import { addStock } from '../controllers/product.controller.js';
import { createProduct,getProducts,updateProduct,deactivateProduct,activateProduct  } from '../controllers/product.controller.js';


const router = Router();

router.get('/', authMiddleware, getProducts);
router.post('/', authMiddleware, authorize('admin'), createProduct);
router.put(
  '/:id',
  authMiddleware,
  authorize('admin'),
  updateProduct
);
router.patch('/:id',
  authMiddleware,
  authorize('admin'),
  updateProduct
);
router.patch('/:id/deactivate', authMiddleware, authorize('admin'), deactivateProduct);
router.patch('/:id/activate', authMiddleware, authorize('admin'), activateProduct);
router.patch(
  '/:id/add-stock',
  authMiddleware,
  authorize('admin'),
  addStock
);

export default router;
