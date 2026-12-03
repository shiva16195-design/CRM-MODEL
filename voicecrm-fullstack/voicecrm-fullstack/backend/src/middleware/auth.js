const jwt = require('jsonwebtoken');
const { ApiError } = require('../utils/helpers');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new ApiError('Missing or invalid authorization header.', 401));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'voicecrm-demo-secret-change-me');
    req.userId = payload.sub;
    next();
  } catch (err) {
    next(new ApiError('Session expired or invalid. Please log in again.', 401));
  }
}

module.exports = { requireAuth };
