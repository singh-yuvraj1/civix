const { errorResponse } = require('../utils/responseHandler');

/**
 * Zod validation middleware wrapper
 */
const validate = (schema) => (req, res, next) => {
  try {
    const validated = schema.parse(req.body);
    req.body = validated;
    next();
  } catch (err) {
    if (err.errors) {
      const formattedErrors = err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message
      }));
      return errorResponse(res, 400, 'Validation failed', formattedErrors);
    }
    return errorResponse(res, 400, err.message || 'Validation error');
  }
};

module.exports = validate;
