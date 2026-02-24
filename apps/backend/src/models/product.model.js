import pool from '../config/db.js';

/* =========================
   CREATE PRODUCT
========================= */
export const createProduct = async ({
  name,
  stock,
  cost_price,
  price,
  category_id
}) => {
  const result = await pool.query(
    `INSERT INTO products
     (name, stock, cost_price, price, category_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      name,
      stock,
      cost_price,
      price,
      category_id
    ]
  );

  return result.rows[0];
};

/* =========================
   UPDATE PRODUCT
========================= */
export const updateProduct = async (id, data) => {
  const {
    name,
    stock,
    cost_price,
    price
  } = data;

  const result = await pool.query(
    `UPDATE products
     SET name = $1,
         stock = $2,
         cost_price = $3,
         price = $4
     WHERE id = $5
     RETURNING *`,
    [
      name,
      stock,
      cost_price,
      price,
      id
    ]
  );

  return result.rows[0];
};
