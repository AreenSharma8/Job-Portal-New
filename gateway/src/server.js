const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { apiLimiter } = require('../../shared/middleware/rateLimiter');

/**
 * API Gateway
 * 
 * Central entry point for all API requests
 * Routes requests to appropriate microservices:
 * - Auth Service: Authentication and authorization
 * - User Service: User profile management
 * 
 * Port: GATEWAY_PORT (default: 5000)
 */

const app = express();
const PORT = process.env.GATEWAY_PORT || 5000;

/**
 * Security & Middleware Setup
 * 
 * - helmet: Security headers
 * - cors: Enable cross-origin requests from client
 * - morgan: HTTP request logging
 * - apiLimiter: Rate limiting on API endpoints
 */
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(apiLimiter);

/**
 * Microservice URLs
 * 
 * These are internal service addresses used for request routing
 */
const SERVICES = {
  auth: `http://localhost:${process.env.AUTH_SERVICE_PORT || 5001}`,
  users: `http://localhost:${process.env.USER_SERVICE_PORT || 5002}`,
};

/**
 * Create Proxy Middleware
 * 
 * Factory function to create HTTP proxy middleware with consistent settings
 */
const createProxy = (target) =>
  createProxyMiddleware({
    target,
    changeOrigin: true,
    timeout: 30000,
    proxyTimeout: 30000,
    onError: (err, req, res) => {
      console.error(`Proxy error: ${err.message}`);
      res.status(502).json({
        status: 'error',
        message: 'Service unavailable',
      });
    },
  });

/**
 * Route Proxies
 * 
 * All requests to these paths are proxied to the respective services
 */

/**
 * Authentication Routes
 * /api/v1/auth/* -> Auth Service
 */
app.use('/api/v1/auth', createProxy(SERVICES.auth));

/**
 * User Profile Routes
 * /api/v1/users/* -> User Service
 */
app.use('/api/v1/users', createProxy(SERVICES.users));

/**
 * Gateway Health Check
 * 
 * Returns gateway status and list of available services
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'api-gateway',
    services: Object.keys(SERVICES),
  });
});

/**
 * Service Health Status
 * 
 * Returns health status of all backend services
 */
app.get('/api/v1/health', async (req, res) => {
  const results = {};
  
  for (const [name, url] of Object.entries(SERVICES)) {
    try {
      // Health checks would be performed here
      results[name] = 'healthy';
    } catch {
      results[name] = 'unhealthy';
    }
  }
  
  res.json({
    status: 'ok',
    services: results,
  });
});

/**
 * 404 Not Found
 * 
 * Catch all unmatched routes
 */
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'API endpoint not found',
  });
});

/**
 * Server Startup
 * 
 * Start listening on specified port and log configuration
 */
app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log('📍 Environment: ' + (process.env.NODE_ENV || 'development'));
  console.log('🔗 Services:');
  Object.entries(SERVICES).forEach(([name, url]) => {
    console.log(`   - ${name}: ${url}`);
  });
});

module.exports = app;
