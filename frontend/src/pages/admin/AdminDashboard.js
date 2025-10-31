import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
  FaUsers,
  FaCalendar,
  FaComments,
  FaChartBar,
  FaEdit,
  FaTrash,
  FaEye,
  FaSearch,
} from 'react-icons/fa';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [forumContent, setForumContent] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAppointments: 0,
    forumPosts: 0,
    systemHealth: 98,
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') {
        const response = await api.get('/admin/users');
        setUsers(response.data);
      } else if (activeTab === 'appointments') {
        const response = await api.get('/admin/appointments');
        setAppointments(response.data);
      } else if (activeTab === 'content') {
        const response = await api.get('/admin/forum');
        setForumContent(response.data);
      } else {
        // Fetch stats for overview
        const statsResponse = await api.get('/admin/stats');
        setStats(statsResponse.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Tab configuration
  const tabs = [
    { id: 'overview', label: 'Overview', icon: FaChartBar },
    { id: 'users', label: 'Users', icon: FaUsers },
    { id: 'appointments', label: 'Appointments', icon: FaCalendar },
    { id: 'content', label: 'Content', icon: FaComments },
  ];

  const bgColor = isDark ? 'bg-gray-800' : 'bg-white';
  const textColor = isDark ? 'text-gray-100' : 'text-gray-900';
  const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';
  const hoverBgColor = isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className={`text-4xl font-bold ${textColor}`}>Admin Dashboard</h1>
          <p
            className={`text-sm ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            } mt-1`}
          >
            Manage your platform
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        className={`${bgColor} rounded-lg shadow border ${borderColor} overflow-hidden`}
      >
        <div className="flex flex-wrap">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-all border-b-2 ${
                  isActive
                    ? 'text-blue-600 border-blue-600 bg-blue-50'
                    : `${textColor} border-transparent ${hoverBgColor}`
                } ${isDark && isActive ? 'bg-blue-900 bg-opacity-30' : ''}`}
              >
                <Icon className="text-lg" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Section */}
      <div className={`${bgColor} rounded-lg shadow border ${borderColor} p-6`}>
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {!loading && activeTab === 'overview' && (
          <OverviewTab stats={stats} isDark={isDark} />
        )}
        {!loading && activeTab === 'users' && (
          <UsersTab
            users={users}
            isDark={isDark}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            borderColor={borderColor}
            textColor={textColor}
            hoverBgColor={hoverBgColor}
          />
        )}
        {!loading && activeTab === 'appointments' && (
          <AppointmentsTab
            appointments={appointments}
            isDark={isDark}
            borderColor={borderColor}
            textColor={textColor}
            hoverBgColor={hoverBgColor}
          />
        )}
        {!loading && activeTab === 'content' && (
          <ContentTab
            content={forumContent}
            isDark={isDark}
            borderColor={borderColor}
            textColor={textColor}
            hoverBgColor={hoverBgColor}
          />
        )}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ stats, isDark }) => {
  const statCards = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: FaUsers,
      color: 'blue',
    },
    {
      label: 'Appointments',
      value: stats.totalAppointments,
      icon: FaCalendar,
      color: 'green',
    },
    {
      label: 'Forum Posts',
      value: stats.forumPosts,
      icon: FaComments,
      color: 'purple',
    },
    {
      label: 'System Health',
      value: `${stats.systemHealth}%`,
      icon: FaChartBar,
      color: 'yellow',
    },
  ];

  const colorClasses = {
    blue: isDark ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-600',
    green: isDark
      ? 'bg-green-900 text-green-200'
      : 'bg-green-100 text-green-600',
    purple: isDark
      ? 'bg-purple-900 text-purple-200'
      : 'bg-purple-100 text-purple-600',
    yellow: isDark
      ? 'bg-yellow-900 text-yellow-200'
      : 'bg-yellow-100 text-yellow-600',
  };

  return (
    <div>
      <h2
        className={`text-2xl font-bold mb-6 ${
          isDark ? 'text-gray-100' : 'text-gray-900'
        }`}
      >
        System Overview
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className={`${
                isDark ? 'bg-gray-700' : 'bg-white'
              } rounded-lg shadow p-6 border ${
                isDark ? 'border-gray-600' : 'border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className={`${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    } text-sm mb-1`}
                  >
                    {stat.label}
                  </p>
                  <p
                    className={`text-3xl font-bold ${
                      isDark ? 'text-gray-100' : 'text-gray-900'
                    }`}
                  >
                    {stat.value}
                  </p>
                </div>
                <div className={`p-4 rounded-lg ${colorClasses[stat.color]}`}>
                  <Icon className="text-2xl" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div
        className={`mt-8 p-6 ${
          isDark ? 'bg-gray-700' : 'bg-gray-50'
        } rounded-lg`}
      >
        <h3
          className={`text-lg font-semibold mb-4 ${
            isDark ? 'text-gray-100' : 'text-gray-900'
          }`}
        >
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={() => {
              toast.success('Report generation started');
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            📊 View Reports
          </button>
          <button 
            onClick={() => {
              toast.success('Announcement feature coming soon');
            }}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-medium"
          >
            📢 Send Announcement
          </button>
          <button 
            onClick={() => {
              toast.success('System settings coming soon');
            }}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition font-medium"
          >
            ⚙️ System Settings
          </button>
        </div>
      </div>
    </div>
  );
};

// Users Tab Component
const UsersTab = ({
  users,
  isDark,
  searchTerm,
  setSearchTerm,
  borderColor,
  textColor,
  hoverBgColor,
}) => {
  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        toast.success('User deleted successfully');
        // Refresh the list
        window.location.reload();
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      await api.put(`/admin/users/${userId}`, { isActive: !currentStatus });
      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      // Refresh the list
      window.location.reload();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleViewUser = (user) => {
    toast.success(`User: ${user.firstName} ${user.lastName} (${user.email})`);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2
          className={`text-2xl font-bold ${
            isDark ? 'text-gray-100' : 'text-gray-900'
          }`}
        >
          Users Management
        </h2>
        <div className="relative">
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`pl-10 pr-4 py-2 rounded-lg border ${borderColor} ${
              isDark ? 'bg-gray-700 text-gray-100' : 'bg-white text-gray-900'
            } focus:outline-none focus:ring-2 focus:ring-blue-500`}
          />
        </div>
      </div>

      <div className={`overflow-x-auto border ${borderColor} rounded-lg`}>
        <table className="w-full">
          <thead className={isDark ? 'bg-gray-700' : 'bg-gray-100'}>
            <tr>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Name
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Email
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Role
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Status
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className={`px-6 py-8 text-center ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  No users found
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr
                  key={user._id}
                  className={`border-t ${borderColor} ${hoverBgColor} transition`}
                >
                  <td className={`px-6 py-4 ${textColor}`}>
                    {user.firstName} {user.lastName}
                  </td>
                  <td
                    className={`px-6 py-4 ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}
                  >
                    {user.email}
                  </td>
                  <td className={`px-6 py-4`}>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        user.role === 'admin'
                          ? 'bg-red-100 text-red-800'
                          : user.role === 'doctor'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className={`px-6 py-4`}>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        user.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className={`px-6 py-4 flex gap-3`}>
                    <button 
                      onClick={() => handleViewUser(user)}
                      className="text-blue-600 hover:text-blue-800 transition text-lg"
                      title="View user details"
                    >
                      <FaEye />
                    </button>
                    <button 
                      onClick={() => handleToggleUserStatus(user._id, user.isActive)}
                      className={`transition text-lg ${
                        user.isActive 
                          ? 'text-yellow-600 hover:text-yellow-800' 
                          : 'text-green-600 hover:text-green-800'
                      }`}
                      title={user.isActive ? 'Deactivate user' : 'Activate user'}
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user._id)}
                      className="text-red-600 hover:text-red-800 transition text-lg"
                      title="Delete user"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Appointments Tab Component
const AppointmentsTab = ({
  appointments,
  isDark,
  borderColor,
  textColor,
  hoverBgColor,
}) => {
  const handleApproveAppointment = async (appointmentId) => {
    try {
      await api.put(`/admin/appointments/${appointmentId}`, {
        status: 'approved',
      });
      toast.success('Appointment approved');
      // Refresh the list
      window.location.reload();
    } catch (error) {
      toast.error('Failed to approve appointment');
    }
  };

  const handleRejectAppointment = async (appointmentId) => {
    try {
      await api.put(`/admin/appointments/${appointmentId}`, {
        status: 'rejected',
      });
      toast.success('Appointment rejected');
      // Refresh the list
      window.location.reload();
    } catch (error) {
      toast.error('Failed to reject appointment');
    }
  };

  return (
    <div>
      <h2
        className={`text-2xl font-bold mb-6 ${
          isDark ? 'text-gray-100' : 'text-gray-900'
        }`}
      >
        Appointments Management
      </h2>

      <div className={`overflow-x-auto border ${borderColor} rounded-lg`}>
        <table className="w-full">
          <thead className={isDark ? 'bg-gray-700' : 'bg-gray-100'}>
            <tr>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Patient
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Doctor
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Date
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Status
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className={`px-6 py-8 text-center ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  No appointments found
                </td>
              </tr>
            ) : (
              appointments.map((appointment) => (
                <tr
                  key={appointment._id}
                  className={`border-t ${borderColor} ${hoverBgColor} transition`}
                >
                  <td className={`px-6 py-4 ${textColor}`}>
                    {appointment.patientName || 'N/A'}
                  </td>
                  <td className={`px-6 py-4 ${textColor}`}>
                    {appointment.doctorName || 'N/A'}
                  </td>
                  <td
                    className={`px-6 py-4 ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}
                  >
                    {new Date(appointment.date).toLocaleDateString()}
                  </td>
                  <td className={`px-6 py-4`}>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        appointment.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : appointment.status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </td>
                  <td className={`px-6 py-4 flex gap-2`}>
                    <button
                      onClick={() => handleApproveAppointment(appointment._id)}
                      className="text-green-600 hover:text-green-800 transition text-sm font-medium"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleRejectAppointment(appointment._id)}
                      className="text-red-600 hover:text-red-800 transition text-sm font-medium"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Content Tab Component
const ContentTab = ({
  content,
  isDark,
  borderColor,
  textColor,
  hoverBgColor,
}) => {
  const handleDeleteContent = async (contentId) => {
    if (window.confirm('Are you sure you want to delete this content?')) {
      try {
        await api.delete(`/admin/forum/${contentId}`);
        toast.success('Content deleted successfully');
        // Refresh the list
        window.location.reload();
      } catch (error) {
        toast.error('Failed to delete content');
      }
    }
  };

  return (
    <div>
      <h2
        className={`text-2xl font-bold mb-6 ${
          isDark ? 'text-gray-100' : 'text-gray-900'
        }`}
      >
        Forum Content Management
      </h2>

      <div className={`overflow-x-auto border ${borderColor} rounded-lg`}>
        <table className="w-full">
          <thead className={isDark ? 'bg-gray-700' : 'bg-gray-100'}>
            <tr>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Title
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Author
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Date
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Type
              </th>
              <th
                className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {content.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className={`px-6 py-8 text-center ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  No content found
                </td>
              </tr>
            ) : (
              content.map((item) => (
                <tr
                  key={item._id}
                  className={`border-t ${borderColor} ${hoverBgColor} transition`}
                >
                  <td className={`px-6 py-4 ${textColor} max-w-xs truncate`}>
                    {item.title}
                  </td>
                  <td
                    className={`px-6 py-4 ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}
                  >
                    {item.authorName || 'Anonymous'}
                  </td>
                  <td
                    className={`px-6 py-4 ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}
                  >
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td className={`px-6 py-4`}>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        item.type === 'question'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className={`px-6 py-4 flex gap-2`}>
                    <button className="text-blue-600 hover:text-blue-800 transition">
                      <FaEye />
                    </button>
                    <button
                      onClick={() => handleDeleteContent(item._id)}
                      className="text-red-600 hover:text-red-800 transition"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
