const AppError = require('../utils/AppError');

/**
 * Role-based access control middleware factory.
 * Usage: router.delete('/...', protect, checkRole('admin'), handler)
 *
 * @param {...string} roles - Allowed roles (e.g., 'admin', 'user')
 */
const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. This route requires one of these roles: ${roles.join(', ')}`,
          403
        )
      );
    }
    next();
  };
};

module.exports = { checkRole };
