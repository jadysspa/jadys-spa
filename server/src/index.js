require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const pool = require('./config/db');
const publicRoutes = require('./routes/publicRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: "Jady's Spa API" });
});

app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

async function ensureDefaultAdmin() {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM admin_users');
    if (rows[0].total === 0) {
      const username = process.env.ADMIN_DEFAULT_USER || 'jadys';
      const password = process.env.ADMIN_DEFAULT_PASS || 'JadysSpa2026!';
      const hash = await bcrypt.hash(password, 10);
      await pool.query(
        'INSERT INTO admin_users (username, password_hash, full_name) VALUES (?, ?, ?)',
        [username, hash, "Administradora Jady's Spa"]
      );
      console.log(`Usuario admin inicial creado -> usuario: ${username}`);
    }
  } catch (err) {
    console.warn('No se pudo verificar/crear admin inicial (revisa MySQL):', err.message);
  }
}

app.listen(PORT, async () => {
  console.log(`Servidor de Jady's Spa escuchando en http://localhost:${PORT}`);
  await ensureDefaultAdmin();
});
