const ApplicantProfile = require('../models/ApplicantProfile');
const AppError = require('../../../../shared/utils/AppError');

/**
 * User Service Controller
 * 
 * Handles user profile management operations:
 * - Getting user profile information
 * - Updating user profile details
 */

/**
 * Get My Profile - Retrieve current user's profile
 * 
 * @route GET /api/v1/users/profile/my
 * @auth Required
 * @returns {object} User profile data
 */
exports.getMyProfile = async (req, res, next) => {
  try {
    // Find existing profile or create a new one
    let profile = await ApplicantProfile.findOne({ userId: req.user.id });
    if (!profile) {
      profile = await ApplicantProfile.create({ userId: req.user.id });
    }
    
    res.status(200).json({
      status: 'success',
      data: { profile },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update My Profile - Update current user's profile information
 * 
 * @route PUT /api/v1/users/profile/my
 * @auth Required
 * @body {string} headline - Professional headline
 * @body {string} summary - Professional summary/bio
 * @body {string} phone - Contact phone number
 * @body {string} location - Geographic location
 * @body {array} skills - List of professional skills
 * @body {array} experience - Work experience history
 * @body {array} education - Educational background
 * @body {object} socialLinks - Social media profiles
 * @returns {object} Updated profile data
 */
exports.updateMyProfile = async (req, res, next) => {
  try {
    // Define allowed fields that can be updated
    const allowedFields = [
      'headline',
      'summary',
      'phone',
      'location',
      'skills',
      'experience',
      'education',
      'socialLinks',
    ];

    // Extract only allowed fields from request body
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Find and update profile (create if doesn't exist)
    const profile = await ApplicantProfile.findOneAndUpdate(
      { userId: req.user.id },
      updates,
      {
        new: true, // Return updated document
        runValidators: true, // Run schema validators
        upsert: true, // Create if doesn't exist
      }
    );

    res.status(200).json({
      status: 'success',
      data: { profile },
    });
  } catch (error) {
    next(error);
  }
};
