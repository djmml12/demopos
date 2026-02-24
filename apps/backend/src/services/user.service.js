import {
  getUsersModel,
  createUserModel,
  updateUserModel,
} from "../models/user.model.js";

import bcrypt from "bcryptjs";
import db from "../config/db.js"; // 🔥 IMPORTANTE: ajusta si tu ruta es diferente

/* ==============================
   GET USERS
============================== */

export const getUsersService = async () => {
  return await getUsersModel();
};

/* ==============================
   CREATE USER (CORREGIDO)
============================== */

export const createUserService = async (data) => {
  if (!data.name || !data.email || !data.password || !data.role) {
    throw new Error("Datos incompletos");
  }

  // 1️⃣ Hashear contraseña
  const hashedPassword = await bcrypt.hash(data.password, 10);

  // 2️⃣ Buscar role_id en tabla roles
  const roleResult = await db.query(
    "SELECT id FROM roles WHERE name = $1",
    [data.role]
  );

  if (roleResult.rows.length === 0) {
    throw new Error("Rol inválido");
  }

  const roleId = roleResult.rows[0].id;

  // 3️⃣ Crear usuario usando role_id (NO string role)
  return await createUserModel({
    name: data.name,
    email: data.email,
    password: hashedPassword,
    role_id: roleId,
    is_active: true,
  });
};

/* ==============================
   UPDATE USER (OPCIONAL MEJORA)
============================== */

export const updateUserService = async (id, data) => {
  // Si viene cambio de contraseña
  if (data.password) {
    data.password = await bcrypt.hash(data.password, 10);
  }

  // Si viene cambio de rol
  if (data.role) {
    const roleResult = await db.query(
      "SELECT id FROM roles WHERE name = $1",
      [data.role]
    );

    if (roleResult.rows.length === 0) {
      throw new Error("Rol inválido");
    }

    data.role_id = roleResult.rows[0].id;
    delete data.role; // 🔥 evitamos guardar string viejo
  }

  return await updateUserModel(id, data);
};