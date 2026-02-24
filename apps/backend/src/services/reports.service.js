import pool from '../config/db.js';

/* =====================================================
   📊 DASHBOARD SUMMARY (CAPA 1)
===================================================== */
export const getDashboardSummaryService = async (from, to, user_id) => {

  const values = [from, to];
  let userFilter = '';

  if (user_id) {
    values.push(user_id);
    userFilter = `AND s.user_id = $${values.length}`;
  }

  /* =========================
     TOTAL SALES
  ========================== */
  const totalSalesQuery = `
    SELECT COALESCE(SUM(s.total), 0) AS total_sales
    FROM sales s
    WHERE s.status = 'completed'
      AND s.created_at >= $1
      AND s.created_at < ($2::date + INTERVAL '1 day')
      ${userFilter};
  `;

  /* =========================
     AVG TICKET
  ========================== */
  const avgTicketQuery = `
    SELECT COALESCE(AVG(s.total), 0) AS avg_ticket
    FROM sales s
    WHERE s.status = 'completed'
      AND s.created_at >= $1
      AND s.created_at < ($2::date + INTERVAL '1 day')
      ${userFilter};
  `;

  /* =========================
     TOP PRODUCT
  ========================== */
  const topProductQuery = `
    SELECT p.name, SUM(si.quantity) AS units
    FROM sale_items si
    JOIN products p ON p.id = si.product_id
    JOIN sales s ON s.id = si.sale_id
    WHERE s.status = 'completed'
      AND s.created_at >= $1
      AND s.created_at < ($2::date + INTERVAL '1 day')
      ${userFilter}
    GROUP BY p.name
    ORDER BY units DESC
    LIMIT 1;
  `;

  /* =========================
     TOTAL PROFIT (REAL)
  ========================== */
  const profitQuery = `
    SELECT COALESCE(
      SUM((si.price_at_sale - si.cost_at_sale) * si.quantity),
      0
    ) AS total_profit
    FROM sale_items si
    JOIN sales s ON s.id = si.sale_id
    WHERE s.status = 'completed'
      AND s.created_at >= $1
      AND s.created_at < ($2::date + INTERVAL '1 day')
      ${userFilter};
  `;

  /* =========================
     TOP SELLER
  ========================== */
  const topSellerQuery = `
    SELECT u.name, SUM(s.total) AS total_sold
    FROM sales s
    JOIN users u ON u.id = s.user_id
    WHERE s.status = 'completed'
      AND s.created_at >= $1
      AND s.created_at < ($2::date + INTERVAL '1 day')
      ${userFilter}
    GROUP BY u.name
    ORDER BY total_sold DESC
    LIMIT 1;
  `;

  const [
    totalSales,
    avgTicket,
    topProduct,
    profit,
    topSeller
  ] = await Promise.all([
    pool.query(totalSalesQuery, values),
    pool.query(avgTicketQuery, values),
    pool.query(topProductQuery, values),
    pool.query(profitQuery, values),
    pool.query(topSellerQuery, values),
  ]);

  return {
    total_sales: Number(totalSales.rows[0].total_sales),
    avg_ticket: Number(avgTicket.rows[0].avg_ticket),
    total_profit: Number(profit.rows[0].total_profit),
    top_product: topProduct.rows[0] || null,
    top_seller: topSeller.rows[0] || null
  };
};


/* =====================================================
   👤 REPORTE POR CAJERO (YA EXISTENTE)
===================================================== */
export const getCashierRangeData = async (from, to) => {

  const result = await pool.query(
    `
    SELECT
      u.name AS cashier,
      COUNT(s.id) AS total_sales,
      SUM(s.total) AS total_amount
    FROM sales s
    JOIN users u ON u.id = s.user_id
    WHERE s.status = 'completed'
      AND s.created_at >= $1
      AND s.created_at < ($2::date + INTERVAL '1 day')
    GROUP BY u.name
    ORDER BY total_amount DESC
    `,
    [from, to]
  );

  return result.rows;
};
