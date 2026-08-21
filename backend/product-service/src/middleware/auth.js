const jwt = require('jsonwebtoken');

function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return next();
  try {
    const token = header.split(' ')[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'change-me-later');
  } catch {
    return res.status(401).json({ success: false, code: 'INVALID_TOKEN', message: 'Your session is invalid.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') return res.status(403).json({ success: false, code: 'ADMIN_REQUIRED', message: 'Administrator access is required.' });
  next();
}

module.exports = { optionalAuth, requireAdmin };
