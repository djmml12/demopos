import pool from '../config/db.js';
import { getCashierRangeData } from '../services/reports.service.js';
import { exportToExcel } from '../utils/exportExcel.js';
import { exportToPdf } from '../utils/exportPdf.js';
import { getDashboardSummaryService } from '../services/reports.service.js';

export const getDailyReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        DATE(created_at) AS date,
        COUNT(*) AS total_sales,
        COALESCE(SUM(total), 0) AS total_amount
      FROM sales
      WHERE status = 'completed'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener reporte diario' });
  }
};

export const getCashierReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        u.id AS user_id,
        u.name AS cashier,
        COUNT(s.id) AS total_sales,
        COALESCE(SUM(s.total), 0) AS total_amount
      FROM sales s
      JOIN users u ON u.id = s.user_id
      WHERE s.status = 'completed'
      GROUP BY u.id, u.name
      ORDER BY total_amount DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Error al obtener la caja por cajero'
    });
  }
};

export const getDailyCashierReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        DATE(s.created_at) AS date,
        u.id AS user_id,
        u.name AS cashier,
        COUNT(s.id) AS total_sales,
        COALESCE(SUM(s.total), 0) AS total_amount
      FROM sales s
      JOIN users u ON u.id = s.user_id
      WHERE s.status = 'completed'
      GROUP BY DATE(s.created_at), u.id, u.name
      ORDER BY date DESC, total_amount DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Error al obtener la caja por cajero y día'
    });
  }
};

export const getTodayCashierReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        u.id AS user_id,
        u.name AS cashier,
        COUNT(s.id) AS total_sales,
        COALESCE(SUM(s.total), 0) AS total_amount
      FROM sales s
      JOIN users u ON u.id = s.user_id
      WHERE s.status = 'completed'
        AND DATE(s.created_at) = CURRENT_DATE
      GROUP BY u.id, u.name
      ORDER BY total_amount DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Error al obtener la caja de hoy por cajero'
    });
  }
};

export const getCashierRangeReport = async (req, res) => {
  try {
    const { from, to } = req.query;

    // 1️⃣ Validaciones
    if (!from || !to) {
      return res.status(400).json({
        message: 'Parámetros from y to son obligatorios (YYYY-MM-DD)'
      });
    }

    // 2️⃣ Query
    const result = await pool.query(
      `
      SELECT
        u.id AS user_id,
        u.name AS cashier,
        COUNT(s.id) AS total_sales,
        COALESCE(SUM(s.total), 0) AS total_amount
      FROM sales s
      JOIN users u ON u.id = s.user_id
      WHERE s.status = 'completed'
        AND s.created_at >= $1
        AND s.created_at <  ($2::date + INTERVAL '1 day')
      GROUP BY u.id, u.name
      ORDER BY total_amount DESC
      `,
      [from, to]
    );

    res.json({
      from,
      to,
      results: result.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Error al obtener la caja por rango de fechas'
    });
  }
};

export const getCanceledSalesReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        s.id AS sale_id,
        s.total,
        s.created_at AS sold_at,
        s.canceled_at,
        u1.name AS sold_by,
        u2.name AS canceled_by
      FROM sales s
      JOIN users u1 ON u1.id = s.user_id
      LEFT JOIN users u2 ON u2.id = s.canceled_by
      WHERE s.status = 'canceled'
      ORDER BY s.canceled_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Error al obtener auditoría de cancelaciones'
    });
  }
};

export const exportCashierRangeReport = async (req, res) => {
  const { from, to, format } = req.query;

  if (!from || !to || !format) {
    return res.status(400).json({
      message: 'from, to y format son obligatorios'
    });
  }

  const data = await getCashierRangeData(from, to);

  if (format === 'excel') {
    return exportToExcel(res, data, `reporte_${from}_a_${to}`);
  }

  if (format === 'pdf') {
    return exportToPdf(res, data, `Reporte de ventas ${from} a ${to}`);
  }

  return res.status(400).json({ message: 'Formato no soportado' });
};

export const getDashboardSummary = async (req, res) => {
  try {
    const { from, to, user_id } = req.query;

    const data = await getDashboardSummaryService(from, to, user_id);

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error generando dashboard' });
  }
};
