import bcrypt from 'bcrypt';
import pool from '../config/db.js';

const createAdmin = async () => {
  const password = 'admin123';
  const hash = await bcrypt.hash(password, 10);

  await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING`,
    ['Administrador', 'admin@pos.com', hash, 'admin']
  );

  console.log('✅ Usuario admin creado');
  process.exit(0);
};

createAdmin();
