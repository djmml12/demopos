import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/db.js';

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1️⃣ Buscar usuario con rol
    const userResult = await db.query(
      `
      SELECT 
        u.id,
        u.email,
        u.password,
        r.name AS role_name,
        r.id AS role_id
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.email = $1
      `,
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const user = userResult.rows[0];

    // 2️⃣ Validar contraseña
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    // 3️⃣ Obtener permisos del rol
    const permissionsResult = await db.query(
      `
      SELECT p.name
      FROM permissions p
      JOIN role_permissions rp ON rp.permission_id = p.id
      WHERE rp.role_id = $1
      `,
      [user.role_id]
    );

    const permissions = permissionsResult.rows.map(p => p.name);

    // 4️⃣ Crear token
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role_name,
        permissions
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // 5️⃣ Respuesta limpia
    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role_name,
        permissions
      }
    });

  } catch (error) {
    console.error('LOGIN ERROR:', error);
    return res.status(500).json({
      message: 'Error interno del servidor'
    });
  }
};