const nodemailer = require('nodemailer');
const { logger } = require('./logger');

// Create transporter
let transporter = null;

try {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  // Verify transporter configuration
  transporter.verify((error, success) => {
    if (error) {
      logger.error('SMTP configuration error:', error);
    } else {
      logger.info('SMTP server is ready to send emails');
    }
  });
} catch (error) {
  logger.error('Failed to initialize email transporter:', error);
}

/**
 * Send email verification code
 * @param {string} to - Recipient email
 * @param {string} code - Verification code
 * @param {string} firstName - User's first name
 */
const sendVerificationEmail = async (to, code, firstName) => {
  try {
    if (!transporter) {
      logger.warn('Email transporter not initialized, skipping email send');
      return true;
    }

    const mailOptions = {
      from: `"Smart Care" <${process.env.SMTP_USER}>`,
      to,
      subject: 'Verify Your Email - Smart Care',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h1 style="color: #2563eb; margin: 0; text-align: center;">Smart Care</h1>
          </div>

          <div style="background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h2 style="color: #1f2937; margin-bottom: 20px;">Welcome to Smart Care, ${firstName}!</h2>

            <p style="color: #6b7280; line-height: 1.6; margin-bottom: 20px;">
              Thank you for registering with Smart Care. To complete your registration and secure your account,
              please verify your email address using the code below:
            </p>

            <div style="background-color: #f3f4f6; border: 2px solid #d1d5db; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
              <h3 style="color: #1f2937; margin: 0; font-size: 24px; letter-spacing: 4px; font-weight: bold;">
                ${code}
              </h3>
            </div>

            <p style="color: #6b7280; line-height: 1.6; margin-bottom: 20px;">
              This verification code will expire in 24 hours. If you didn't create an account with Smart Care,
              please ignore this email.
            </p>

            <p style="color: #6b7280; line-height: 1.6;">
              If you have any questions, please contact our support team.
            </p>
          </div>

          <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 14px;">
            <p>&copy; 2024 Smart Care. All rights reserved.</p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Verification email sent to ${to}: ${info.messageId}`);
    return true;
  } catch (error) {
    logger.error('Error sending verification email:', error);
    throw new Error('Failed to send verification email');
  }
};

/**
 * Send password reset email
 * @param {string} to - Recipient email
 * @param {string} resetToken - Password reset token
 * @param {string} firstName - User's first name
 */
const sendPasswordResetEmail = async (to, resetToken, firstName) => {
  try {
    if (!transporter) {
      logger.warn('Email transporter not initialized, skipping email send');
      return true;
    }

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: `"Smart Care" <${process.env.SMTP_USER}>`,
      to,
      subject: 'Reset Your Password - Smart Care',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h1 style="color: #2563eb; margin: 0; text-align: center;">Smart Care</h1>
          </div>

          <div style="background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h2 style="color: #1f2937; margin-bottom: 20px;">Password Reset Request</h2>

            <p style="color: #6b7280; line-height: 1.6; margin-bottom: 20px;">
              Hi ${firstName}, we received a request to reset your password for your Smart Care account.
              Click the button below to reset your password:
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}"
                 style="background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                Reset Password
              </a>
            </div>

            <p style="color: #6b7280; line-height: 1.6; margin-bottom: 20px;">
              This password reset link will expire in 1 hour for security reasons.
              If you didn't request a password reset, please ignore this email.
            </p>

            <p style="color: #dc2626; font-size: 14px; margin-bottom: 20px;">
              <strong>Security Note:</strong> Never share this email or the reset link with anyone.
            </p>
          </div>

          <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 14px;">
            <p>&copy; 2024 Smart Care. All rights reserved.</p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Password reset email sent to ${to}: ${info.messageId}`);
    return true;
  } catch (error) {
    logger.error('Error sending password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail
};