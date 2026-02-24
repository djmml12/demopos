import pool from '../config/db.js';
import {
  createProduct,
  updateProduct
} from '../models/product.model.js';

/* =========================
   CREATE PRODUCT
========================= */
export const createProductService = async (data) => {
  const { name, price } = data;

  if (!name || price <= 0) {
    throw new Error('Datos de producto inválidos');
  }

  return await createProduct(data);
};

/* =========================
   GET PRODUCTS
========================= */
export const getProductsService = async (
  category_id,
  includeInactive = false
) => {
  const values = [];
  let query = "SELECT * FROM products";

  const conditions = [];

  if (category_id) {
    values.push(Number(category_id));
    conditions.push(`category_id = $${values.length}`);
  }

  if (!includeInactive) {
    conditions.push(`is_active = true`);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  query += " ORDER BY id ASC";

  const result = await pool.query(query, values);

  return result.rows;
};

/* =========================
   UPDATE PRODUCT
========================= */
export const updateProductService = async (id, data) => {
  if (data.price && data.price < 0) {
    throw new Error('Precio inválido');
  }

  if (data.cost_price && data.cost_price < 0) {
    throw new Error('Costo inválido');
  }

  return await updateProduct(id, data);
};

/* =========================
   DEACTIVATE PRODUCT
========================= */
export const deactivateProductService = async (id) => {
  const result = await pool.query(
    "UPDATE products SET is_active = false WHERE id = $1 RETURNING *",
    [id]
  );

  return result.rows[0];
};

/* =========================
   ACTIVATE PRODUCT
========================= */
export const activateProductService = async (id) => {
  const result = await pool.query(
    "UPDATE products SET is_active = true WHERE id = $1 RETURNING *",
    [id]
  );

  return result.rows[0];
};
