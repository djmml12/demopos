import { Router } from 'express';

import {
  getDailyReport,
  getCashierReport,
  getDailyCashierReport,
  getTodayCashierReport,
  getCashierRangeReport,
  getCanceledSalesReport,
  exportCashierRangeReport,
  getDashboardSummary
} from '../controllers/reports.controller.js';

import { authMiddleware } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';

const router = Router();

/* ===============================
   📊 DASHBOARD CAPA 1
================================ */
router.get(
  '/dashboard',
  authMiddleware,
  authorize('admin'),
  getDashboardSummary
);

/* ===============================
   📅 CAJA DIARIA GENERAL
================================ */
router.get(
  '/daily',
  authMiddleware,
  authorize('admin'),
  getDailyReport
);

/* ===============================
   👤 CAJA POR CAJERO (HISTÓRICA)
================================ */
router.get(
  '/cashiers',
  authMiddleware,
  authorize('admin'),
  getCashierReport
);

/* ===============================
   📆 CAJA POR CAJERO POR DÍA
================================ */
router.get(
  '/cashiers/daily',
  authMiddleware,
  authorize('admin'),
  getDailyCashierReport
);

/* ===============================
   📍 CAJA POR CAJERO HOY
================================ */
router.get(
  '/cashiers/today',
  authMiddleware,
  authorize('admin'),
  getTodayCashierReport
);

/* ===============================
   📆 CAJA POR RANGO DE TIEMPO
================================ */
router.get(
  '/cashiers/range',
  authMiddleware,
  authorize('admin'),
  getCashierRangeReport
);

/* ===============================
   🚫 AUDITORÍA DE CANCELACIONES
================================ */
router.get(
  '/cancellations',
  authMiddleware,
  authorize('admin'),
  getCanceledSalesReport
);

/* ===============================
   📤 EXPORTACIÓN
================================ */
router.get(
  '/cashiers/range/export',
  authMiddleware,
  authorize('admin'),
  exportCashierRangeReport
);

export default router;
