const { validationResult } = require('express-validator');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const {
  ValidationError,
  AuthenticationError,
  ConflictError,
} = require('../utils/errors');
const { logger } = require('../utils/logger');
const emailService = require('../utils/email');

// Validation rules
const registerValidation = [
  require('express-validator').body('email').isEmail().normalizeEmail(),
  require('express-validator').body('password').isLength({ min: 6 }),
  require('express-validator')
    .body('firstName')
    .trim()
    .isLength({ min: 1, max: 50 }),
  require('express-validator')
    .body('lastName')
    .trim()
    .isLength({ min: 1, max: 50 }),
  require('express-validator')
    .body('role')
    .optional()
    .isIn(['patient', 'doctor', 'admin']),
];

const loginValidation = [
  require('express-validator').body('email').isEmail().normalizeEmail(),
  require('express-validator').body('password').exists(),
];

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError('Validation failed');
  }

  const {
    email,
    password,
    firstName,
    lastName,
    phone,
    dateOfBirth,
    role = 'patient',
  } = req.body;

  // Check if user exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new ConflictError('User already exists with this email');
  }

  // Generate email verification code
  const verificationCode = Math.floor(
    100000 + Math.random() * 900000
  ).toString();
  const verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

  // Create user
  const user = await User.create({
    email,
    password,
    firstName,
    lastName,
    phone,
    dateOfBirth,
    role,
    emailVerificationCode: verificationCode,
    emailVerificationExpires: verificationExpires,
  });

  // Send verification email
  try {
    await emailService.sendVerificationEmail(
      user.email,
      verificationCode,
      user.firstName
    );
    logger.info(`Verification email sent to: ${user.email}`);
  } catch (emailError) {
    logger.error('Failed to send verification email:', emailError);
    // Don't fail registration if email fails, but log it
  }

  res.status(201).json({
    success: true,
    message:
      'User registered successfully. Please check your email for verification code.',
    data: {
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    },
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError('Validation failed');
  }

  const { email, password } = req.body;

  // Check if user exists and get password
  const user = await User.findByEmail(email).select('+password');
  if (!user) {
    throw new AuthenticationError('Invalid credentials');
  }

  // Check if account is active
  if (!user.isActive) {
    throw new AuthenticationError('Account is deactivated');
  }

  // Check if email is verified
  if (!user.isEmailVerified) {
    // Generate new verification code and send email
    const verificationCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();
    const verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

    // Update user with new verification code
    user.emailVerificationCode = verificationCode;
    user.emailVerificationExpires = verificationExpires;
    await user.save();

    // Send verification email
    try {
      await emailService.sendVerificationEmail(
        user.email,
        verificationCode,
        user.firstName
      );
      logger.info(`Verification email sent to: ${user.email}`);
    } catch (emailError) {
      logger.error('Failed to send verification email:', emailError);
    }

    // Return response indicating unverified account with email
    res.status(403).json({
      success: false,
      error: {
        code: 'UNVERIFIED_EMAIL',
        message: 'Please verify your email before logging in',
        email: user.email, // Send email back so frontend knows where to send code
      },
    });
    return;
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AuthenticationError('Invalid credentials');
  }

  // Generate tokens
  const accessToken = user.generateAuthToken();
  const refreshToken = user.generateRefreshToken();

  // Add refresh token to user
  await user.addRefreshToken(refreshToken);

  // Set cookies
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  // Remove password from response
  const userResponse = user.toObject();
  delete userResponse.password;
  delete userResponse.refreshTokens;

  logger.info(`User logged in: ${user.email}`);

  res.json({
    success: true,
    data: {
      user: userResponse,
      accessToken,
    },
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.cookies;

  if (token) {
    // Remove refresh token from user
    await req.user.removeRefreshToken(token);
  }

  // Clear cookies
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');

  logger.info(`User logged out: ${req.user.email}`);

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public (with refresh token)
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.cookies || req.body;

  if (!token) {
    throw new AuthenticationError('Refresh token is required');
  }

  // Verify refresh token
  const decoded = require('jsonwebtoken').verify(
    token,
    process.env.JWT_REFRESH_SECRET
  );

  // Find user
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw new AuthenticationError('Invalid refresh token');
  }

  // Check if refresh token exists
  const tokenExists = user.refreshTokens.some((t) => t.token === token);
  if (!tokenExists) {
    throw new AuthenticationError('Invalid refresh token');
  }

  // Generate new tokens
  const accessToken = user.generateAuthToken();
  const newRefreshToken = user.generateRefreshToken();

  // Replace old refresh token with new one
  await user.removeRefreshToken(token);
  await user.addRefreshToken(newRefreshToken);

  // Set new cookies
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie('refreshToken', newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  logger.info(`Token refreshed for user: ${user.email}`);

  res.json({
    success: true,
    data: {
      accessToken,
    },
  });
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  res.json({
    success: true,
    data: {
      user,
    },
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/me
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['firstName', 'lastName', 'phone', 'dateOfBirth'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    data: {
      user,
    },
  });
});

// @desc    Verify email
// @route   POST /api/auth/verify-email
// @access  Public
const verifyEmail = asyncHandler(async (req, res) => {
  const { email, code } = req.body;

  if (!email || !code) {
    throw new ValidationError('Email and verification code are required');
  }

  const user = await User.findOne({ email, emailVerificationCode: code });

  if (!user) {
    throw new ValidationError('Invalid verification code');
  }

  // Check if code is expired (24 hours)
  if (user.emailVerificationExpires < Date.now()) {
    throw new ValidationError('Verification code has expired');
  }

  // Mark email as verified
  user.isEmailVerified = true;
  user.emailVerificationCode = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  logger.info(`Email verified for user: ${email}`);

  res.status(200).json({
    success: true,
    message: 'Email verified successfully',
  });
});

// @desc    Resend verification email
// @route   POST /api/auth/resend-verification
// @access  Public
const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ValidationError('Email is required');
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new ValidationError('User not found');
  }

  if (user.isEmailVerified) {
    throw new ConflictError('Email is already verified');
  }

  // Generate new verification code
  const verificationCode = Math.floor(
    100000 + Math.random() * 900000
  ).toString();
  const verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

  user.emailVerificationCode = verificationCode;
  user.emailVerificationExpires = verificationExpires;
  await user.save();

  // Send verification email
  try {
    await emailService.sendVerificationEmail(
      user.email,
      verificationCode,
      user.firstName
    );
    logger.info(`Verification email resent to: ${user.email}`);
  } catch (emailError) {
    logger.error('Failed to resend verification email:', emailError);
    throw new Error('Failed to send verification email');
  }

  res.status(200).json({
    success: true,
    message: 'Verification code sent successfully',
  });
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ValidationError('Email is required');
  }

  const user = await User.findOne({ email });

  if (!user) {
    // Don't reveal if user exists or not for security
    return res.status(200).json({
      success: true,
      message:
        'If an account with that email exists, a password reset link has been sent.',
    });
  }

  // Generate reset token
  const resetToken =
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15);
  const resetExpires = Date.now() + 60 * 60 * 1000; // 1 hour

  user.passwordResetToken = resetToken;
  user.passwordResetExpires = resetExpires;
  await user.save();

  // Send reset email
  try {
    await emailService.sendPasswordResetEmail(
      user.email,
      resetToken,
      user.firstName
    );
    logger.info(`Password reset email sent to: ${user.email}`);
  } catch (emailError) {
    logger.error('Failed to send password reset email:', emailError);
    // Don't fail the request if email fails, but log it
  }

  res.status(200).json({
    success: true,
    message:
      'If an account with that email exists, a password reset link has been sent.',
  });
});

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  if (!token || !password) {
    throw new ValidationError('Token and password are required');
  }

  if (password.length < 6) {
    throw new ValidationError('Password must be at least 6 characters long');
  }

  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new ValidationError('Invalid or expired reset token');
  }

  // Update password
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  logger.info(`Password reset successful for user: ${user.email}`);

  res.status(200).json({
    success: true,
    message: 'Password reset successful',
  });
});

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  getMe,
  updateProfile,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  registerValidation,
  loginValidation,
};
