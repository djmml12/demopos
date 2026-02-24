import 'dotenv/config';   // 👈 AGREGA ESTA LÍNEA ARRIBA

console.log("🔥 SERVER CORRECTO EJECUTÁNDOSE 🔥");

import app from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🔥 Backend POS corriendo en puerto ${PORT}`);
});