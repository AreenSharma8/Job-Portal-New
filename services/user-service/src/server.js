const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('../../../shared/config/db');
const errorHandler = require('../../../shared/middleware/errorHandler');
const userRoutes = require('./routes/userRoutes');

/**
 * User Service
 * 
 * Microservice responsible for:
 * - User profile management
 * - Profile creation and updates
 * - User information retrieval
 * 
 * Port: USER_SERVICE_PORT (default: 5002)
 */

const app = express();
const PORT = process.env.USER_SERVICE_PORT || 5002;

/**
 * Middleware Setup
 * 
 * - helmet: Security headers
 * - cors: Enable cross-origin requests from client
 * - morgan: HTTP request logging
 */
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

/**
 * Health Check Endpoint
 * 
 * Check service and database status
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'user-service',
  });
});

/**
 * Routes
 * 
 * All user profile management routes
 */
app.use('/api/v1/users', userRoutes);

/**
 * Error Handler
 * 
 * Global error handling middleware
 */
app.use(errorHandler);

/**
 * Server Startup
 * 
 * 1. Connects to MongoDB
 * 2. Loads user routes
 * 3. Starts listening on specified port
 */
const start = async () => {
  try {
    // Connect to MongoDB
    console.log('🔄 Connecting to MongoDB...');
    await connectDB(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');

    // Start server
    app.listen(PORT, () => {
      console.log(`👤 User Service running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

start();

module.exports = app;
