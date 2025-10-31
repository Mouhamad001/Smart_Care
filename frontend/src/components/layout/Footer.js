import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const Footer = () => {
  const { isDark } = useTheme();
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className={`border-t transition-colors duration-300 mt-auto ${
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">SC</span>
              </div>
              <span
                className={`text-xl font-bold ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}
              >
                Smart Care
              </span>
            </div>
            <p
              className={`text-sm max-w-md ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}
            >
              Connecting patients with healthcare professionals through
              innovative technology. Book appointments, access medical forums,
              and manage your health journey seamlessly.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3
              className={`text-sm font-semibold uppercase tracking-wider mb-4 ${
                isDark ? 'text-gray-200' : 'text-gray-900'
              }`}
            >
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/doctors"
                  className={`text-sm hover:text-primary-600 transition-colors ${
                    isDark
                      ? 'text-gray-400 hover:text-primary-400'
                      : 'text-gray-600'
                  }`}
                >
                  Find Doctors
                </Link>
              </li>
              <li>
                <Link
                  to="/appointments"
                  className={`text-sm hover:text-primary-600 transition-colors ${
                    isDark
                      ? 'text-gray-400 hover:text-primary-400'
                      : 'text-gray-600'
                  }`}
                >
                  My Appointments
                </Link>
              </li>
              <li>
                <Link
                  to="/forum"
                  className={`text-sm hover:text-primary-600 transition-colors ${
                    isDark
                      ? 'text-gray-400 hover:text-primary-400'
                      : 'text-gray-600'
                  }`}
                >
                  Medical Forum
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  className={`text-sm hover:text-primary-600 transition-colors ${
                    isDark
                      ? 'text-gray-400 hover:text-primary-400'
                      : 'text-gray-600'
                  }`}
                >
                  My Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3
              className={`text-sm font-semibold uppercase tracking-wider mb-4 ${
                isDark ? 'text-gray-200' : 'text-gray-900'
              }`}
            >
              Support
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="mailto:support@smartcare.com"
                  className={`text-sm hover:text-primary-600 transition-colors ${
                    isDark
                      ? 'text-gray-400 hover:text-primary-400'
                      : 'text-gray-600'
                  }`}
                >
                  Contact Support
                </a>
              </li>
              <li>
                <Link
                  to="/help"
                  className={`text-sm hover:text-primary-600 transition-colors ${
                    isDark
                      ? 'text-gray-400 hover:text-primary-400'
                      : 'text-gray-600'
                  }`}
                >
                  Help Center
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className={`text-sm hover:text-primary-600 transition-colors ${
                    isDark
                      ? 'text-gray-400 hover:text-primary-400'
                      : 'text-gray-600'
                  }`}
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className={`text-sm hover:text-primary-600 transition-colors ${
                    isDark
                      ? 'text-gray-400 hover:text-primary-400'
                      : 'text-gray-600'
                  }`}
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div
          className={`border-t mt-8 pt-8 flex flex-col md:flex-row justify-between items-center ${
            isDark ? 'border-gray-700' : 'border-gray-200'
          }`}
        >
          <p
            className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
          >
            © {currentYear} Smart Care. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <button
              onClick={() => window.open('https://facebook.com', '_blank')}
              className={`text-sm hover:underline focus:outline-none transition-colors ${
                isDark
                  ? 'text-gray-400 hover:text-primary-400'
                  : 'text-gray-600 hover:text-primary-600'
              }`}
              aria-label="Visit our Facebook page"
            >
              Facebook
            </button>
            <button
              onClick={() => window.open('https://twitter.com', '_blank')}
              className={`text-sm hover:underline focus:outline-none transition-colors ${
                isDark
                  ? 'text-gray-400 hover:text-primary-400'
                  : 'text-gray-600 hover:text-primary-600'
              }`}
              aria-label="Visit our Twitter page"
            >
              Twitter
            </button>
            <button
              onClick={() => window.open('https://linkedin.com', '_blank')}
              className={`text-sm hover:underline focus:outline-none transition-colors ${
                isDark
                  ? 'text-gray-400 hover:text-primary-400'
                  : 'text-gray-600 hover:text-primary-600'
              }`}
              aria-label="Visit our LinkedIn page"
            >
              LinkedIn
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
