'use strict';

require('dotenv').config();                 // Load .env FIRST before any other imports

const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const swaggerUi  = require('swagger-ui-express');
const cookieParser = require('cookie-parser');

const connectDB     = require('./config/db');
const swaggerSpec   = require('./config/swagger');
const v1Routes      = require('./routes/v1');
const errorHandler  = require('./middleware/errorHandler');
const logger        = require('./utils/logger');
const AppError      = require('./utils/AppError');

// ─── Connect to MongoDB ───────────────────────────────────────────────────────
connectDB();

const app = express();

// ─── Security Middleware ──────────────────────────────────────────────────────
// helmet sets secure HTTP response headers (X-XSS-Protection, etc.)
app.use(helmet());

// CORS — only allow requests from the configured client origin
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true, // Allow cookies to be sent cross-origin
  })
);

// ─── Request Logging (Morgan → Winston) ──────────────────────────────────────
// In development: colourful dev format; in production: combined (Apache-style)
const morganFormat = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
app.use(
  morgan(morganFormat, {
    stream: { write: (message) => logger.info(message.trim()) },
  })
);

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' })); // Reject payloads > 10 KB (prevent DoS)
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ─── Data Sanitization: NoSQL Injection Prevention ───────────────────────────
// Strips keys containing `$` or `.` from req.body, req.query, req.params
app.use(mongoSanitize());

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Task Manager API is running 🚀',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/v1', v1Routes);

// ─── Swagger UI ───────────────────────────────────────────────────────────────
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Task Manager API Docs',
    swaggerOptions: { persistAuthorization: true }, // Keep auth token between reloads
  })
);

// ─── 404 Handler — catch-all for undefined routes ─────────────────────────────
app.all('*', (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found on this server.`, 404));
});

// ─── Centralized Error Handler ─────────────────────────────────────────────────
// Must be registered AFTER all routes
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  logger.info(`Swagger UI available at http://localhost:${PORT}/api-docs`);
});

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
// On unhandled rejections, close the server cleanly before exiting
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});

module.exports = app; // Export for testing
