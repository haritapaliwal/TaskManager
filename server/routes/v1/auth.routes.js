const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const { register, login, getMe, refreshToken, logout } = require('../../controllers/authController');
const { protect } = require('../../middleware/authMiddleware');
const { validateRegister, validateLogin } = require('../../middleware/validate');

// ─── Rate limiter: apply only to auth endpoints ───────────────────────────────
// This protects against brute-force login and register spam.
const authLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  max: parseInt(process.env.RATE_LIMIT_MAX) || 20,
  standardHeaders: true,  // Return limit info in `RateLimit-*` headers
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
});

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication and token management
 */

router.post('/register', authLimiter, validateRegister, register);
router.post('/login',    authLimiter, validateLogin,    login);
router.post('/refresh',  authLimiter, refreshToken);
router.get('/me',  protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;
