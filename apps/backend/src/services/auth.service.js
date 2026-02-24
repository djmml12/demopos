import bcrypt from 'bcryptjs';
import db from '../db/index.js';
import { findUserByEmail } from '../models/user.model.js';
import { generateToken } from '../utils/jwt.js';

export const loginService = async (email, password) => {
  // 1️⃣ Buscar usuario con rol
  const user = await findUserByEmail(email);

  if (!user) {
    throw new Error('Usuario no existe');
  }

  // 2️⃣ Validar contraseña
  const valid = await bcrypt.compare(password, user.password);

  if (!valid) {
    throw new Error('Credenciales incorrectas');
  }

  // 3️⃣ Obtener permisos del rol
  const permissionsResult = await db.query(`
    SELECT p.name
    FROM permissions p
    JOIN role_permissions rp ON rp.permission_id = p.id
    WHERE rp.role_id = $1
  `, [user.role_id]);

  const permissions = permissionsResult.rows.map(p => p.name);

  // 4️⃣ Crear payload seguro
  const payload = {
    id: user.id,
    role: user.role_name,
    permissions
  };

  // 5️⃣ Generar token con permisos incluidos
  const token = generateToken(payload);

  // 6️⃣ Retornar información limpia (sin password)
  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role_name,
      permissions
    }
  };
};