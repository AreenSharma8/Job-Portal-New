const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../../../../shared/middleware/auth');
const {
  registerValidation,
  loginValidation,
} = require('../../../../shared/middleware/validation');
const { authLimiter } = require('../../../../shared/middleware/rateLimiter');

/**
 * Authentication Routes
 * 
 * All auth endpoints with rate limiting to prevent abuse
 */

/**
 * POST /api/v1/auth/register
 * Register a new user account
 */
router.post('/register', authLimiter, registerValidation, authController.register);

/**
 * POST /api/v1/auth/login
 * Login with email and password
 */
router.post('/login', authLimiter, loginValidation, authController.login);

/**
 * POST /api/v1/auth/refresh-token
 * Get new access token using refresh token
 */
router.post('/refresh-token', authController.refreshToken);

/**
 * POST /api/v1/auth/logout
 * Logout and clear refresh token
 * Requires authentication
 */
router.post('/logout', authenticate, authController.logout);

/**
 * GET /api/v1/auth/me
 * Get current authenticated user's information
 * Requires authentication
 */
router.get('/me', authenticate, authController.getMe);

module.exports = router;
