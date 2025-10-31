const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AuthenticationError, AuthorizationError } = require('../utils/errors');
const { asyncHandler } = require('./errorHandler');

// Middleware to authenticate JWT token
const authenticate = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies
  else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw new AuthenticationError('Access token is required');
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    const user = await User.findById(decoded.id).select('+password');

    if (!user) {
      throw new AuthenticationError('User not found');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Account is deactivated');
    }

    // Add user to request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AuthenticationError('Access token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new AuthenticationError('Invalid access token');
    } else {
      throw error;
    }
  }
});

// Middleware to authorize based on roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new AuthenticationError('Authentication required');
    }

    if (!roles.includes(req.user.role)) {
      throw new AuthorizationError(`Role '${req.user.role}' is not authorized to access this resource`);
    }

    next();
  };
};

// Specific role middlewares
const requirePatient = authorize('patient');
const requireDoctor = authorize('doctor');
const requireAdmin = authorize('admin');
const requireDoctorOrAdmin = authorize('doctor', 'admin');
const requirePatientOrDoctor = authorize('patient', 'doctor');

// Middleware to refresh token
const refreshToken = asyncHandler(async (req, res, next) => {
  const { refreshToken: token } = req.cookies || req.body;

  if (!token) {
    throw new AuthenticationError('Refresh token is required');
  }

  try {
    // Verify refresh token
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    // Find user and check if refresh token exists
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new AuthenticationError('User not found');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Account is deactivated');
    }

    // Check if refresh token exists in user's tokens
    const tokenExists = user.refreshTokens.some(t => t.token === token);

    if (!tokenExists) {
      // Token might be expired or invalid, clear all refresh tokens for security
      user.refreshTokens = [];
      await user.save();
      throw new AuthenticationError('Invalid refresh token');
    }

    // Generate new access token
    const accessToken = user.generateAuthToken();

    // Set new access token in cookie
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000 // 15 minutes
    });

    req.user = user;
    req.newAccessToken = accessToken;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AuthenticationError('Refresh token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new AuthenticationError('Invalid refresh token');
    } else {
      throw error;
    }
  }
});

module.exports = {
  authenticate,
  authorize,
  requirePatient,
  requireDoctor,
  requireAdmin,
  requireDoctorOrAdmin,
  requirePatientOrDoctor,
  refreshToken
};