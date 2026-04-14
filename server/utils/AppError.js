/**
 * A simple custom error class that extends the built-in Error.
 * Lets us attach an HTTP status code to any error we throw,
 * so the centralized error handler can respond correctly.
 *
 * Usage:
 *   throw new AppError('Not found', 404);
 *   return next(new AppError('Unauthorized', 401));
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Distinguish from programming errors

    // Capture stack trace, excluding the constructor call itself
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
