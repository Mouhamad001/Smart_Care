const mongoose = require('mongoose');
const { logger } = require('./logger');

// Centralized MongoDB connection with robust retry and timeouts
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || '';

  if (!uri) {
    logger.error('MONGODB_URI is not set', {
      component: 'db',
      hint: 'Provide a valid mongodb+srv:// URI in your .env'
    });
    throw new Error('Missing MONGODB_URI environment variable');
  }

  // Warn if URI does not use SRV when not localhost
  if (!uri.startsWith('mongodb+srv://') && !uri.includes('localhost') && !uri.includes('127.0.0.1')) {
    logger.warn('MongoDB URI is not using mongodb+srv://. Atlas clusters typically require SRV.', { uriPreview: uri.slice(0, 16) + '...' });
  }

  // Set up connection event listeners
  mongoose.connection.on('connected', () => {
    logger.info('MongoDB connected successfully', { event: 'connected' });
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected', { event: 'disconnected' });
  });

  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error:', err);
  });

  // Handle process termination
  process.on('SIGINT', async () => {
    try {
      await mongoose.connection.close();
      logger.info('MongoDB connection closed due to app termination', { event: 'shutdown' });
      process.exit(0);
    } catch (err) {
      logger.error('Error closing MongoDB connection:', err);
      process.exit(1);
    }
  });

  // Recommended Mongoose options for modern drivers / Atlas
  const options = {
    serverSelectionTimeoutMS: 90000,     // Increased from 60000
    connectTimeoutMS: 90000,             // Increased from 60000
    socketTimeoutMS: 180000,             // Increased from 120000
    maxPoolSize: 30,                     // Increased from 20
    minPoolSize: 10,                     // Increased from 5
    retryWrites: true,
    w: 'majority',
    // Additional performance optimizations
    autoIndex: true,                     // Build indexes
    maxIdleTimeMS: 120000,               // Close idle connections after 2 minutes
    heartbeatFrequencyMS: 10000,         // Check server status every 10 seconds
    // Connection pool options
    family: 4,                          // Use IPv4, skip trying IPv6
    // Compression for better performance
    compressors: ['zlib'],              // Enable compression
    zlibCompressionLevel: 6             // Balanced compression level
  };

  let attempt = 0;
  const maxRetries = 5;
  const baseDelayMs = 2000;

  while (attempt < maxRetries) {
    try {
      attempt += 1;
      const conn = await mongoose.connect(uri, options);

      // Attach connection event listeners once
      if (!mongoose.connection.listeners('error').length) {
        mongoose.connection.on('error', (err) => {
          logger.error('MongoDB connection error:', err);
        });
      }
      if (!mongoose.connection.listeners('disconnected').length) {
        mongoose.connection.on('disconnected', () => {
          logger.warn('MongoDB disconnected', { event: 'disconnected' });
        });
      }

      // Log MongoDB and driver versions for debugging
      try {
        const admin = conn.connection.db.admin();
        const serverInfo = await admin.serverInfo();
        logger.info('MongoDB Server Info', {
          connection: conn.connection.host,
          mongoVersion: serverInfo.version,
          mongoEngine: serverInfo.storageEngine?.name || 'unknown',
          driverVersion: mongoose.version
        });
      } catch (e) {
        // Non-critical error, just log it
        logger.warn('Could not get MongoDB server info', { error: e.message });
      }

      logger.info('MongoDB Connected', { connection: conn.connection.host, event: 'connect' });
      return conn;
    } catch (error) {
      const isLast = attempt >= maxRetries;
      logger.error('Database connection error', {
        message: 'Database connection error',
        attempt,
        maxRetries,
        code: error.code,
        name: error.name,
        reason: error.reason?.codeName || error.reason?.message
      });

      if (isLast) {
        // Give a helpful hint for common DNS/network issues
        logger.error('MongoDB connection failed after retries', {
          hint: 'Check internet connectivity, DNS resolution, IP access list in Atlas, and that the URI is correct.'
        });
        throw error;
      }

      const backoff = baseDelayMs * Math.pow(2, attempt - 1);
      await new Promise((r) => setTimeout(r, backoff));
    }
  }
};

module.exports = connectDB;