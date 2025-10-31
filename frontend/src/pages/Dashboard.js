import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import api from '../utils/api';
import { FaCalendarAlt, FaComments, FaUserMd, FaBell } from 'react-icons/fa';

const Dashboard = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    totalAppointments: 0,
    forumPosts: 0,
    unreadNotifications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch upcoming appointments
        const appointmentsResponse = await api.get('/appointments/upcoming');
        // Handle different response structures
        const upcomingAppointments = Array.isArray(
          appointmentsResponse.data?.data?.appointments
        )
          ? appointmentsResponse.data.data.appointments
          : Array.isArray(appointmentsResponse.data?.appointments)
          ? appointmentsResponse.data.appointments
          : [];

        // Fetch total appointments (you might want to add this endpoint)
        // For now, we'll just use upcoming count
        const totalAppointments = upcomingAppointments.length;

        // Fetch forum posts count (you might want to add this endpoint)
        // For now, set to 0
        const forumPosts = 0;

        setStats({
          upcomingAppointments: upcomingAppointments.length,
          totalAppointments,
          forumPosts,
          unreadNotifications: unreadCount,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        // Set default stats on error
        setStats({
          upcomingAppointments: 0,
          totalAppointments: 0,
          forumPosts: 0,
          unreadNotifications: unreadCount,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [unreadCount]);

  const statCards = [
    {
      title: 'Upcoming Appointments',
      value: stats.upcomingAppointments,
      icon: FaCalendarAlt,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Total Appointments',
      value: stats.totalAppointments,
      icon: FaCalendarAlt,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Forum Posts',
      value: stats.forumPosts,
      icon: FaComments,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Unread Notifications',
      value: stats.unreadNotifications,
      icon: FaBell,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div
        className={`rounded-lg shadow-soft p-6 transition-colors duration-300 ${
          isDark ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
        }`}
      >
        <h1
          className={`text-2xl font-bold mb-2 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}
        >
          Welcome back, {user?.firstName}!
        </h1>
        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
          Here's an overview of your healthcare activity.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className={`rounded-lg shadow-soft p-6 transition-colors duration-300 ${
                isDark ? 'bg-gray-800' : 'bg-white'
              }`}
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className="ml-4">
                  <p
                    className={`text-sm font-medium ${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    }`}
                  >
                    {stat.title}
                  </p>
                  <p
                    className={`text-2xl font-bold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div
        className={`rounded-lg shadow-soft p-6 transition-colors duration-300 ${
          isDark ? 'bg-gray-800' : 'bg-white'
        }`}
      >
        <h2
          className={`text-lg font-semibold mb-4 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}
        >
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/appointments/book')}
            className={`py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-all duration-200 ${
              isDark
                ? 'bg-primary-600 text-white hover:bg-primary-700 hover:shadow-lg'
                : 'bg-primary-600 text-white hover:bg-primary-700 hover:shadow-lg'
            }`}
          >
            <FaCalendarAlt className="w-4 h-4" />
            <span>Book Appointment</span>
          </button>
          <button
            onClick={() => navigate('/doctors')}
            className={`py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-all duration-200 ${
              isDark
                ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg'
                : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg'
            }`}
          >
            <FaUserMd className="w-4 h-4" />
            <span>Find Doctors</span>
          </button>
          <button
            onClick={() => navigate('/forum')}
            className={`py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-all duration-200 ${
              isDark
                ? 'bg-purple-600 text-white hover:bg-purple-700 hover:shadow-lg'
                : 'bg-purple-600 text-white hover:bg-purple-700 hover:shadow-lg'
            }`}
          >
            <FaComments className="w-4 h-4" />
            <span>Ask Question</span>
          </button>
        </div>
      </div>

      {/* Recent Activity Placeholder */}
      <div
        className={`rounded-lg shadow-soft p-6 transition-colors duration-300 ${
          isDark ? 'bg-gray-800' : 'bg-white'
        }`}
      >
        <h2
          className={`text-lg font-semibold mb-4 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}
        >
          Recent Activity
        </h2>
        <div
          className={`text-center py-8 ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          <p>No recent activity to display.</p>
          <p className="text-sm mt-1">Your healthcare journey starts here!</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
