const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../../../../shared/middleware/auth');

/**
 * User Profile Routes
 * 
 * All routes require authentication
 * Handles user profile information management
 */

/**
 * GET /api/v1/users/profile/my
 * Get current user's profile information
 * Requires authentication
 */
router.get('/profile/my', authenticate, userController.getMyProfile);

/**
 * PUT /api/v1/users/profile/my
 * Update current user's profile information
 * Requires authentication
 * 
 * Allowed fields:
 * - headline: Professional headline
 * - summary: Professional summary/bio
 * - phone: Contact phone number
 * - location: Geographic location
 * - skills: Array of skills
 * - experience: Array of work experiences
 * - education: Array of educational background
 * - socialLinks: Social media links object
 */
router.put('/profile/my', authenticate, userController.updateMyProfile);

module.exports = router;
