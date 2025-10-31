import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { FaHome } from 'react-icons/fa';

/**
 * AdminFooter Component
 * Minimal footer for admin panel
 * Removes quick links, support, and profile navigation
 * Admin focus: System info and copyright only
 */
const AdminFooter = () => {
  const { isDark } = useTheme();
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className={`border-t transition-colors duration-300 ${
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Left - Branding and Description */}
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
              <FaHome className="text-white text-sm" />
            </div>
            <span
              className={`text-sm font-semibold ${
                isDark ? 'text-gray-200' : 'text-gray-900'
              }`}
            >
              Smart Care Admin
            </span>
          </div>

          {/* Center - System Info */}
          <div
            className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
          >
            System Management & Monitoring
          </div>

          {/* Right - Copyright */}
          <p
            className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
          >
            © {currentYear} Smart Care. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default AdminFooter;
