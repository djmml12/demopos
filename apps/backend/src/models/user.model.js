import pool from "../config/db.js";

/* ===============================
   GET USERS
   Devuelve usuarios con nombre del rol
================================ */

export const getUsersModel = async () => {
  const result = await pool.query(`
    SELECT 
      u.id,
      u.name,
      u.email,
      u.role_id,
      r.name AS role_name,
      u.is_active,
      u.created_at
    FROM users u
    LEFT JOIN roles r ON r.id = u.role_id
    ORDER BY u.id ASC
  `);

  return result.rows;
};

/* ===============================
   FIND USER BY EMAIL
================================ */

export const findUserByEmail = async (email) => {
  const result = await pool.query(
    `
    SELECT 
      u.*,
      r.name AS role_name
    FROM users u
    LEFT JOIN roles r ON r.id = u.role_id
    WHERE u.email = $1
    `,
    [email]
  );

  return result.rows[0];
};

/* ===============================
   CREATE USER
================================ */

export const createUserModel = async (data) => {
  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role_id, is_active)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, name, email, role_id, is_active
    `,
    [
      data.name,
      data.email,
      data.password,
      data.role_id,
      data.is_active ?? true,
    ]
  );

  return result.rows[0];
};

/* ===============================
   UPDATE USER
   Solo actualiza name, role_id, is_active
================================ */

export const updateUserModel = async (id, data) => {
  const result = await pool.query(
    `
    UPDATE users SET
      name = $1,
      role_id = $2,
      is_active = $3
    WHERE id = $4
    RETURNING id, name, email, role_id, is_active
    `,
    [
      data.name,
      data.role_id,
      data.is_active,
      id,
    ]
  );

  return result.rows[0];
};