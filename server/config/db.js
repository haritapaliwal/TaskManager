const mongoose = require('mongoose');
const logger = require('../utils/logger');

/**
 * Connect to MongoDB with automatic retry on failure.
 * Each retry waits 5 seconds before the next attempt (max 5 retries).
 */
const connectDB = async (retries = 5) => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Mongoose 7+ no longer needs these options, but they're harmless
      // useNewUrlParser: true,
      // useUnifiedTopology: true,
    });

    logger.info(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    if (retries === 0) {
      logger.error(`MongoDB connection failed after all retries: ${error.message} - Exiting...`);
      process.exit(1);
    }

    logger.warn(`MongoDB connection failed: ${error.message}. Retrying in 5s... (${retries} retries left)`);
    setTimeout(() => connectDB(retries - 1), 5000);
  }
};

module.exports = connectDB;
