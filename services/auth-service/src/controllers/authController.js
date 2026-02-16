const User = require('../models/User');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../../../../shared/utils/jwt');
const AppError = require('../../../../shared/utils/AppError');

/**
 * Authentication Controller
 * 
 * Handles all authentication-related operations:
 * - User registration
 * - User login
 * - Token refresh
 * - User logout
 * - Getting current user info
 */

/**
 * Register - Create a new user account
 * 
 * @route POST /api/v1/auth/register
 * @body {string} name - User's full name
 * @body {string} email - User's email (must be unique)
 * @body {string} password - User's password (min 6 chars)
 * @body {string} role - User role (default: 'applicant')
 * @returns {object} User data and access token
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('Email already registered', 400));
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'applicant',
    });

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to database
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Set refresh token cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({
      status: 'success',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login - Authenticate user with email and password
 * 
 * @route POST /api/v1/auth/login
 * @body {string} email - User's email
 * @body {string} password - User's password
 * @returns {object} User data and access token
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email and select password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new AppError('Invalid email or password', 401));
    }

    // Check if account is active
    if (!user.isActive) {
      return next(new AppError('Account deactivated. Contact support.', 403));
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return next(new AppError('Invalid email or password', 401));
    }

    // Update last login timestamp
    user.lastLogin = new Date();

    // Generate new tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to database
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Set refresh token cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh Token - Get a new access token using refresh token
 * 
 * @route POST /api/v1/auth/refresh-token
 * @cookie refreshToken - Refresh token from login/register
 * @returns {object} New access token
 */
exports.refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken || req.body.refreshToken;
    if (!token) {
      return next(new AppError('No refresh token provided', 401));
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== token) {
      return next(new AppError('Invalid refresh token', 401));
    }

    // Generate new tokens
    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Save new refresh token
    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    // Set new refresh token cookie
    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      status: 'success',
      data: { accessToken },
    });
  } catch (error) {
    next(new AppError('Invalid or expired refresh token', 401));
  }
};

/**
 * Logout - Clear user session and refresh token
 * 
 * @route POST /api/v1/auth/logout
 * @auth Required - User must be logged in
 * @returns {object} Success message
 */
exports.logout = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      // Remove refresh token from database
      user.refreshToken = undefined;
      await user.save({ validateBeforeSave: false });
    }

    // Clear refresh token cookie
    res.clearCookie('refreshToken');
    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Current User - Retrieve authenticated user's profile
 * 
 * @route GET /api/v1/auth/me
 * @auth Required - User must be logged in
 * @returns {object} Current user's data
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: { user },
  } catch (error) {
    next(error);
  }
};
