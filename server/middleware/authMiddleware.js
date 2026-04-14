const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Protect routes — verify the Bearer JWT in the Authorization header.
 * Attaches the authenticated user object to `req.user`.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Support both Authorization header and cookie
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return next(new AppError('Not authenticated. Please log in.', 401));
  }

  // Verify token integrity and expiry
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Access token expired. Please refresh.', 401));
    }
    return next(new AppError('Invalid token. Please log in again.', 401));
  }

  // Ensure the user still exists in DB (handles deleted accounts)
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(new AppError('User belonging to this token no longer exists.', 401));
  }

  req.user = currentUser;
  next();
});

module.exports = { protect };
