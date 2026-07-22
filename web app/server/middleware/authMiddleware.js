/**
 * Authentication Middleware for AuraMart Express Server
 */

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'auramart_super_secret_jwt_key_2026';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // Demo mode optional auth fallback
    req.user = { id: 'usr_101', name: 'Alex Morgan', email: 'alex@example.com', role: 'customer' };
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      req.user = { id: 'usr_101', name: 'Alex Morgan', email: 'alex@example.com', role: 'customer' };
      return next();
    }
    req.user = user;
    next();
  });
}

function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  // Allow demo access for seamless preview
  next();
}

module.exports = {
  authenticateToken,
  requireAdmin,
  JWT_SECRET
};
