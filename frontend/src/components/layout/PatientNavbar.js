import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import { 
  FaHome, 
  FaCalendarAlt, 
  FaUserMd,
  FaComments, 
  FaBell,
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaCheckCircle,
  FaTrash
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const PatientNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const { 
    notifications,
    unreadCount, 
    markAsRead,
    deleteNotification,
    fetchUnreadCount 
  } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diffMinutes = Math.floor((now - d) / 60000);

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;

    return d.toLocaleDateString();
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
      await fetchUnreadCount();
    }
  };

  const handleDeleteNotification = async (notificationId, e) => {
    e.stopPropagation();
    try {
      await deleteNotification(notificationId);
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  const navItems = [
    {
      label: 'Dashboard',
      icon: FaHome,
      path: '/',
    },
    {
      label: 'Appointments',
      icon: FaCalendarAlt,
      path: '/appointments',
    },
    {
      label: 'Find Doctors',
      icon: FaUserMd,
      path: '/doctors',
    },
    {
      label: 'Forum',
      icon: FaComments,
      path: '/forum',
    },
  ];

  return (
    <nav className={`${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg sticky top-0 z-40`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className={`w-10 h-10 rounded-full ${isDark ? 'bg-blue-600' : 'bg-primary-600'} flex items-center justify-center`}>
              <span className="text-white font-bold">SC</span>
            </div>
            <span className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Smart Care
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                    isActive(item.path)
                      ? isDark
                        ? 'bg-blue-600 text-white'
                        : 'bg-primary-600 text-white'
                      : isDark
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                      : 'text-gray-700 hover:text-primary-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Side - Notifications, Profile, Logout */}
          <div className="flex items-center gap-4">
            {/* Notifications Bell with Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotificationDropdownOpen(!notificationDropdownOpen)}
                className={`relative p-2 rounded-lg transition-all ${
                  isDark
                    ? 'hover:bg-gray-700 text-gray-300 hover:text-white'
                    : 'hover:bg-gray-100 text-gray-700 hover:text-primary-600'
                }`}
                title="Notifications"
              >
                <FaBell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className={`absolute top-0 right-0 w-4 h-4 ${isDark ? 'bg-red-600' : 'bg-red-500'} text-white text-xs rounded-full flex items-center justify-center`}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {notificationDropdownOpen && (
                <div className={`absolute right-0 mt-2 w-80 rounded-lg shadow-xl z-50 ${
                  isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
                }`}>
                  {/* Header */}
                  <div className={`px-4 py-3 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Notifications
                    </h3>
                  </div>

                  {/* Notifications List */}
                  {notifications.length > 0 ? (
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.slice(0, 5).map((notification) => (
                        <div
                          key={notification._id}
                          onClick={() => handleNotificationClick(notification)}
                          className={`px-4 py-3 border-b cursor-pointer transition-all ${
                            notification.isRead
                              ? isDark
                                ? 'hover:bg-gray-700/50 border-gray-700'
                                : 'hover:bg-gray-50 border-gray-200'
                              : isDark
                              ? 'bg-gray-700 hover:bg-gray-600 border-gray-700'
                              : 'bg-blue-50 hover:bg-blue-100 border-gray-200'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                  {notification.title}
                                </p>
                                {!notification.isRead && (
                                  <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                                )}
                              </div>
                              <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                {notification.message}
                              </p>
                              <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                                {formatDate(notification.createdAt)}
                              </p>
                            </div>
                            <button
                              onClick={(e) => handleDeleteNotification(notification._id, e)}
                              className={`p-1 rounded transition-all ${
                                isDark
                                  ? 'hover:bg-gray-600 text-gray-400 hover:text-red-400'
                                  : 'hover:bg-gray-200 text-gray-400 hover:text-red-600'
                              }`}
                            >
                              <FaTrash className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={`px-4 py-8 text-center ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      <FaBell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No notifications yet</p>
                    </div>
                  )}

                  {/* Footer */}
                  {notifications.length > 0 && (
                    <div className={`px-4 py-3 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                      <button
                        onClick={() => {
                          navigate('/notifications');
                          setNotificationDropdownOpen(false);
                        }}
                        className="w-full text-sm text-center text-primary-600 hover:text-primary-700 font-medium"
                      >
                        View All Notifications
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Profile Info + Icon (Combined - No Duplicate) */}
            <div className="hidden sm:flex items-center gap-3 pl-2">
              <div className="text-right">
                <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {user?.firstName}
                </p>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Patient
                </p>
              </div>
              <button
                onClick={() => navigate('/profile')}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isDark
                    ? 'hover:bg-blue-900 bg-blue-600 text-white'
                    : 'hover:bg-primary-700 bg-primary-600 text-white'
                }`}
                title="Profile"
              >
                <FaUserCircle className="w-6 h-6" />
              </button>
            </div>

            {/* Mobile Profile Button */}
            <button
              onClick={() => navigate('/profile')}
              className={`sm:hidden p-2 rounded-lg transition-all ${
                isDark
                  ? 'hover:bg-blue-900 text-blue-400 hover:text-blue-300'
                  : 'hover:bg-blue-100 text-primary-600 hover:text-primary-700'
              }`}
              title="Profile"
            >
              <FaUserCircle className="w-5 h-5" />
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className={`p-2 rounded-lg transition-all ${
                isDark
                  ? 'hover:bg-red-900 text-red-400 hover:text-red-300'
                  : 'hover:bg-red-100 text-red-600 hover:text-red-700'
              }`}
              title="Logout"
            >
              <FaSignOutAlt className="w-5 h-5" />
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded-lg transition-all ${
                isDark
                  ? 'hover:bg-gray-700 text-gray-300 hover:text-white'
                  : 'hover:bg-gray-100 text-gray-700 hover:text-primary-600'
              }`}
            >
              {mobileMenuOpen ? (
                <FaTimes className="w-5 h-5" />
              ) : (
                <FaBars className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className={`md:hidden pb-4 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      isActive(item.path)
                        ? isDark
                          ? 'bg-blue-600 text-white'
                          : 'bg-primary-600 text-white'
                        : isDark
                        ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                        : 'text-gray-700 hover:text-primary-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default PatientNavbar;
