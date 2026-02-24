import pool from "../config/db.js";

/* ================================
   CREATE SALE
================================ */
export const createSaleService = async (userId, items) => {
  if (!items || items.length === 0) {
    throw new Error("La venta no contiene productos");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let total = 0;
    const processedItems = [];

    /* ================================
       VALIDATE & PREPARE ITEMS
    ================================= */
    for (const item of items) {
      if (!item.product_id || !item.quantity || item.quantity <= 0) {
        throw new Error("Item inválido en la venta");
      }

      const productResult = await client.query(
        `
        SELECT id, name, price, cost_price
        FROM products
        WHERE id = $1
        FOR UPDATE
        `,
        [item.product_id]
      );

      if (productResult.rows.length === 0) {
        throw new Error("Producto no existe");
      }

      const product = productResult.rows[0];

      const priceAtSale = Number(product.price);
      const costAtSale = Number(product.cost_price);
      const subtotal = priceAtSale * item.quantity;

      total += subtotal;

      processedItems.push({
        product_id: item.product_id,
        name: product.name, // 👈 nuevo
        quantity: item.quantity,
        price_at_sale: priceAtSale,
        cost_at_sale: costAtSale,
        subtotal
      });
    }

    /* ================================
       CREATE SALE
    ================================= */
    const saleResult = await client.query(
      `
      INSERT INTO sales (user_id, total, status)
      VALUES ($1, $2, 'paid')
      RETURNING id, total, status, created_at
      `,
      [userId, total]
    );

    const sale = saleResult.rows[0];

    /* ================================
       INSERT SALE ITEMS & UPDATE STOCK
    ================================= */
    for (const item of processedItems) {
      await client.query(
        `
        INSERT INTO sale_items
        (sale_id, product_id, quantity, price_at_sale, cost_at_sale, subtotal)
        VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          sale.id,
          item.product_id,
          item.quantity,
          item.price_at_sale,
          item.cost_at_sale,
          item.subtotal
        ]
      );

      await client.query(
        `
        UPDATE products
        SET stock = stock - $1
        WHERE id = $2
        `,
        [item.quantity, item.product_id]
      );
    }

    await client.query("COMMIT");

    /* ================================
       GET USER NAME
    ================================= */
    const userResult = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [userId]
    );

    const userName = userResult.rows[0]?.name || "Cajero";

    /* ================================
       RETURN ENRICHED OBJECT
    ================================= */
    return {
      id: sale.id,
      total: Number(sale.total),
      status: sale.status,
      created_at: sale.created_at,
      user_name: userName,
      items: processedItems.map(item => ({
        name: item.name,
        price: item.price_at_sale,
        quantity: item.quantity
      }))
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


/* ================================
   CANCEL SALE
================================ */
export const cancelSaleService = async (saleId, userId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const saleResult = await client.query(
      `
      SELECT id, status
      FROM sales
      WHERE id = $1
      FOR UPDATE
      `,
      [saleId]
    );

    if (saleResult.rows.length === 0) {
      throw new Error("Venta no encontrada");
    }

    const sale = saleResult.rows[0];

    if (sale.status !== "paid") {
      throw new Error("Solo se pueden anular ventas pagadas");
    }

    const itemsResult = await client.query(
      `
      SELECT product_id, quantity
      FROM sale_items
      WHERE sale_id = $1
      `,
      [saleId]
    );

    /* ================================
       RESTORE STOCK
    ================================= */
    for (const item of itemsResult.rows) {
      await client.query(
        `
        UPDATE products
        SET stock = stock + $1
        WHERE id = $2
        `,
        [item.quantity, item.product_id]
      );
    }

    /* ================================
       UPDATE SALE STATUS
    ================================= */
    const canceledResult = await client.query(
      `
      UPDATE sales
      SET status = 'canceled',
          canceled_at = NOW(),
          canceled_by = $1
      WHERE id = $2
      RETURNING id, status, canceled_at
      `,
      [userId, saleId]
    );

    await client.query("COMMIT");

    const canceledSale = canceledResult.rows[0];

    return {
      id: canceledSale.id,
      status: canceledSale.status,
      canceled_at: canceledSale.canceled_at
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};