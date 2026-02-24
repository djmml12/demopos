import pool from '../config/db.js';

/**
 * Obtener categorías activas
 */
export const getCategories = async (includeInactive = false) => {
  if (includeInactive) {
    const { rows } = await pool.query(
      `SELECT *
       FROM categories
       ORDER BY id`
    );
    return rows;
  }

  const { rows } = await pool.query(
    `SELECT *
     FROM categories
     WHERE is_active = true
     ORDER BY id`
  );

  return rows;
};


/**
 * Crear categoría
 */
export const createCategory = async ({ name }) => {
  const { rows } = await pool.query(
    `INSERT INTO categories (name)
     VALUES ($1)
     RETURNING *`,
    [name]
  );

  return rows[0];
};

/**
 * Actualizar categoría
 */
export const updateCategory = async (id, { name }) => {
  const { rows } = await pool.query(
    `UPDATE categories
     SET name = COALESCE($1, name)
     WHERE id = $2
     RETURNING *`,
    [name, id]
  );

  return rows[0];
};

/**
 * Ocultar categoría (soft delete)
 */
export const deactivateCategory = async (id) => {
  const { rows } = await pool.query(
    `UPDATE categories
     SET is_active = false
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return rows[0];
};

/**
 * Eliminar categoría (hard delete protegido)
 */
export const deleteCategory = async (id) => {

  const check = await pool.query(
    `SELECT COUNT(*) FROM products WHERE category_id = $1`,
    [id]
  );

  if (Number(check.rows[0].count) > 0) {
    throw new Error('No se puede eliminar categoría con productos asociados');
  }

  const { rows } = await pool.query(
    `DELETE FROM categories
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return rows[0];
};

//**reactivar categorias */

export const activateCategory = async (id) => {
  const { rows } = await pool.query(
    `UPDATE categories
     SET is_active = true
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return rows[0];
};
