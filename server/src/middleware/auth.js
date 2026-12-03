const jwt = require('jsonwebtoken');

function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Acceso no autorizado. Inicia sesión.' });
  }

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || 'jadys_spa_dev_secret'
    );
    req.admin = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Sesión expirada o inválida.' });
  }
}

module.exports = { requireAdminAuth };
