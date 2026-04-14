/**
 * Wraps async route handlers to catch any rejected promises
 * and forward them to Express's next() error handler.
 *
 * Without this wrapper, any async error would cause an unhandled promise
 * rejection and the server would hang — no response would be sent.
 *
 * Usage:
 *   router.get('/route', asyncHandler(async (req, res, next) => { ... }))
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
