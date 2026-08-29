const ApiError = require('../utils/ApiError');

// Usage: requireRole('ADMIN', 'DIRECTEUR')
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(ApiError.forbidden("Vous n'avez pas les droits pour cette action"));
  }
  next();
};

module.exports = { requireRole };
