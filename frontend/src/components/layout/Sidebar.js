import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  FaTachometerAlt,
  FaCalendarAlt,
  FaUserMd,
  FaComments,
  FaUser,
  FaBars,
  FaTimes,
} from 'react-icons/fa';

const Sidebar = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navigation = [
    {
      name: 'Dashboard',
      href: '/',
      icon: FaTachometerAlt,
      current: location.pathname === '/',
    },
    {
      name: 'Appointments',
      href: '/appointments',
      icon: FaCalendarAlt,
      current: location.pathname.startsWith('/appointments'),
    },
    {
      name: 'Find Doctors',
      href: '/doctors',
      icon: FaUserMd,
      current: location.pathname === '/doctors',
    },
    {
      name: 'Forum',
      href: '/forum',
      icon: FaComments,
      current: location.pathname.startsWith('/forum'),
    },
    {
      name: 'Profile',
      href: '/profile',
      icon: FaUser,
      current: location.pathname === '/profile',
    },
  ];

  const isActive = (href) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile sidebar backdrop */}
      {!isCollapsed && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setIsCollapsed(true)}
        >
          <div className="absolute inset-0 bg-gray-600 opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 shadow-medium transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          isDark
            ? 'bg-gray-800 border-r border-gray-700'
            : 'bg-white border-r border-gray-200'
        } ${isCollapsed ? '-translate-x-full' : 'translate-x-0'}`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div
            className={`flex items-center justify-between h-16 px-4 border-b ${
              isDark ? 'border-gray-700' : 'border-gray-200'
            }`}
          >
            <h2
              className={`text-lg font-semibold ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}
            >
              Menu
            </h2>
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className={`p-1 rounded-md ${
                isDark
                  ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              } lg:hidden`}
            >
              <FaTimes className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    isActive(item.href)
                      ? isDark
                        ? 'bg-primary-900 text-primary-300 border-r-2 border-primary-500'
                        : 'bg-primary-50 text-primary-700 border-r-2 border-primary-700'
                      : isDark
                      ? 'text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                  onClick={() => setIsCollapsed(true)}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User info */}
          <div
            className={`p-4 border-t ${
              isDark ? 'border-gray-700' : 'border-gray-200'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div
                className={`avatar ${
                  isDark
                    ? 'bg-gray-700 text-gray-200'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {user?.firstName?.[0]}
                {user?.lastName?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium truncate ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}
                >
                  {user?.firstName} {user?.lastName}
                </p>
                <p
                  className={`text-xs capitalize ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  {user?.role}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu button */}
      <button
        onClick={() => setIsCollapsed(false)}
        className={`fixed top-4 left-4 z-30 p-2 rounded-md shadow-medium lg:hidden ${
          isDark
            ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            : 'bg-white text-gray-600 hover:bg-gray-100'
        } ${!isCollapsed ? 'hidden' : ''}`}
      >
        <FaBars className="w-5 h-5" />
      </button>
    </>
  );
};

export default Sidebar;
