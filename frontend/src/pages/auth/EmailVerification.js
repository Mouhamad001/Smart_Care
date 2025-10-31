import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  FaEnvelope,
  FaCheckCircle,
  FaExclamationTriangle,
  FaRedo,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const EmailVerification = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [emailInput, setEmailInput] = useState(''); // For manual email entry

  useEffect(() => {
    // Get email from navigation state or URL params
    const stateEmail = location.state?.email;
    const urlEmail = new URLSearchParams(location.search).get('email');

    if (stateEmail) {
      setEmail(stateEmail);
    } else if (urlEmail) {
      setEmail(decodeURIComponent(urlEmail));
    }
    // Don't redirect anymore - let user enter email manually
  }, [location, navigate]);

  useEffect(() => {
    // Countdown timer for resend button
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleVerification = async (e) => {
    e.preventDefault();

    const emailToUse = email || emailInput;

    if (!emailToUse.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!verificationCode.trim()) {
      setError('Please enter the verification code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/auth/verify-email', {
        email: emailToUse,
        code: verificationCode,
      });

      setVerified(true);
      toast.success('Email verified successfully! Redirecting to dashboard...');

      // Redirect to dashboard after 3 seconds
      setTimeout(() => {
        navigate('/');
      }, 3000);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        'Verification failed. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    const emailToUse = email || emailInput;

    if (!emailToUse.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (countdown > 0) return;

    setResendLoading(true);

    try {
      await api.post('/auth/resend-verification', { email: emailToUse });
      toast.success('Verification code sent! Please check your email.');
      setCountdown(60); // 60 second cooldown
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        'Failed to resend code. Please try again.';
      toast.error(errorMessage);
    } finally {
      setResendLoading(false);
    }
  };

  if (verified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-green-100">
              <FaCheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              Email Verified!
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Your email has been successfully verified. You will be redirected
              to the dashboard shortly.
            </p>
            <div className="mt-6">
              <Link
                to="/"
                className="text-blue-600 hover:text-blue-500 font-medium"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
            <FaEnvelope className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Verify Your Email
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {email
              ? `We've sent a verification code to ${email}`
              : 'Enter your email address to receive a verification code'}
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleVerification}>
          {/* Email field - shown if no email from state/params */}
          {!email && (
            <div>
              <label
                htmlFor="emailInput"
                className="block text-sm font-medium text-gray-700"
              >
                Email Address
              </label>
              <div className="mt-1">
                <input
                  id="emailInput"
                  name="emailInput"
                  type="email"
                  required={!email}
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    setError('');
                  }}
                  className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your email"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="verificationCode"
              className="block text-sm font-medium text-gray-700"
            >
              Verification Code
            </label>
            <div className="mt-1">
              <input
                id="verificationCode"
                name="verificationCode"
                type="text"
                required
                value={verificationCode}
                onChange={(e) => {
                  setVerificationCode(e.target.value);
                  setError('');
                }}
                className={`appearance-none relative block w-full px-3 py-2 border ${
                  error ? 'border-red-300' : 'border-gray-300'
                } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm text-center text-lg tracking-widest`}
                placeholder="000000"
                maxLength="6"
              />
            </div>
            {error && (
              <div className="mt-2 flex items-center text-sm text-red-600">
                <FaExclamationTriangle className="mr-2" />
                {error}
              </div>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Verifying...
                </div>
              ) : (
                'Verify Email'
              )}
            </button>
          </div>

          <div className="text-center space-y-2">
            <p className="text-sm text-gray-600">Didn't receive the code?</p>
            <button
              type="button"
              onClick={handleResendCode}
              disabled={resendLoading || countdown > 0}
              className="text-blue-600 hover:text-blue-500 font-medium disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              {resendLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                  Sending...
                </div>
              ) : countdown > 0 ? (
                <div className="flex items-center">
                  <FaRedo className="mr-2" />
                  Resend in {countdown}s
                </div>
              ) : (
                <div className="flex items-center">
                  <FaRedo className="mr-2" />
                  Resend Code
                </div>
              )}
            </button>
          </div>

          <div className="text-center">
            <span className="text-sm text-gray-600">
              Wrong email?{' '}
              <Link
                to="/register"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Register again
              </Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmailVerification;
