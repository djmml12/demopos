import { Router } from 'express'
import {
  getCategories,
  createCategory,
  updateCategory,
  deactivateCategory,
  activateCategory,
  deleteCategory
} from '../controllers/categories.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js'
import { authorize } from '../middlewares/role.middleware.js'

const router = Router()

router.get('/', authMiddleware, getCategories);

router.post('/', authMiddleware, authorize('admin'), createCategory);

router.put('/:id', authMiddleware, authorize('admin'), updateCategory);

router.patch('/:id/deactivate', authMiddleware, authorize('admin'), deactivateCategory);

router.delete('/:id', authMiddleware, authorize('admin'), deleteCategory);

router.patch(
  '/:id/activate',
  authMiddleware,
  authorize('admin'),
  activateCategory
);


export default router