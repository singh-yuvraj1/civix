const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../config/env');
const { errorResponse } = require('../utils/responseHandler');
const { normalizeRole } = require('../utils/roleHelper');

/**
 * Protect middleware: validates JWT from HTTP-only cookie or Authorization Bearer header
 */
const protect = async (req, res, next) => {
  try {
    let token = null;

    // 1. Check HTTP-only cookie first
    if (req.cookies && req.cookies.civix_token) {
      token = req.cookies.civix_token;
    }
    // 2. Fallback to Bearer token header if present
    else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return errorResponse(res, 401, 'Authentication required. Please log in.');
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return errorResponse(res, 401, 'Session expired. Please log in again.');
      }
      return errorResponse(res, 401, 'Invalid authentication token.');
    }

    // Find active user
    const user = await User.findById(decoded.id);
    if (!user) {
      return errorResponse(res, 401, 'User account no longer exists.');
    }

    if (!user.isActive) {
      return errorResponse(
        res,
        403,
        'Account deactivated. Please contact platform administrators.'
      );
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    return errorResponse(res, 500, 'Authentication error: ' + error.message);
  }
};

/**
 * Role-based authorization middleware
 * @param  {...string} roles Allowed roles ('CITIZEN', 'SUPER_ADMIN', 'GOVERNMENT_OFFICER', 'FIELD_WORKER', etc.)
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 401, 'Authentication required.');
    }

    const userRoleNorm = normalizeRole(req.user.role);
    const hasRole = roles.some((r) => normalizeRole(r) === userRoleNorm);

    if (!hasRole) {
      return errorResponse(
        res,
        403,
        `Access forbidden: requires one of [${roles.join(', ')}] role. Current role: ${req.user.role}`
      );
    }

    next();
  };
};

module.exports = {
  protect,
  authorize,
  normalizeRole
};
