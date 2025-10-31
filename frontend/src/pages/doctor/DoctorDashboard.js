import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../utils/api';
import { 
  FaCalendarAlt, 
  FaClipboardList, 
  FaClock, 
  FaUsers,
  FaArrowRight
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalAppointments: 0,
    totalPatients: 0,
    appointmentsThisMonth: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctorData = async () => {
      try {
        setLoading(true);

        // Fetch doctor's appointments (endpoint automatically filters by doctor role)
        const appointmentsResponse = await api.get('/appointments');
        const appointments = appointmentsResponse.data?.data?.appointments || [];

        // Filter appointments by date
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayAppointments = appointments.filter((apt) => {
          const aptDate = new Date(apt.appointmentDate);
          aptDate.setHours(0, 0, 0, 0);
          return aptDate.getTime() === today.getTime();
        });

        // Get this month's appointments
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        const thisMonthAppointments = appointments.filter((apt) => {
          const aptDate = new Date(apt.appointmentDate);
          return (
            aptDate.getMonth() === currentMonth &&
            aptDate.getFullYear() === currentYear
          );
        });

        // Count unique patients
        const uniquePatients = new Set(
          appointments.map((apt) => apt.patient?._id)
        ).size;

        setStats({
          todayAppointments: todayAppointments.length,
          totalAppointments: appointments.length,
          totalPatients: uniquePatients,
          appointmentsThisMonth: thisMonthAppointments.length,
        });

        // Get recent appointments (next 5)
        const recent = appointments
          .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate))
          .slice(0, 5);
        setRecentAppointments(recent);
      } catch (error) {
        console.error('Failed to fetch doctor data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const StatCard = ({ icon: Icon, label, value, color, onClick }) => (
    <div
      onClick={onClick}
      className={`p-6 rounded-lg cursor-pointer transition-all transform hover:scale-105 ${
        isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:shadow-lg'
      } shadow`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {label}
          </p>
          <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {value}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div>
        <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Welcome back, Dr. {user?.firstName}! 👋
        </h1>
        <p className={`mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Here's what's happening with your practice today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FaClock}
          label="Today's Appointments"
          value={stats.todayAppointments}
          color="bg-blue-500"
          onClick={() => navigate('/doctor/appointments')}
        />
        <StatCard
          icon={FaCalendarAlt}
          label="This Month"
          value={stats.appointmentsThisMonth}
          color="bg-green-500"
          onClick={() => navigate('/doctor/appointments')}
        />
        <StatCard
          icon={FaClipboardList}
          label="Total Appointments"
          value={stats.totalAppointments}
          color="bg-purple-500"
          onClick={() => navigate('/doctor/appointments')}
        />
        <StatCard
          icon={FaUsers}
          label="Total Patients"
          value={stats.totalPatients}
          color="bg-orange-500"
        />
      </div>

      {/* Recent Appointments */}
      <div
        className={`rounded-lg p-6 ${
          isDark ? 'bg-gray-800' : 'bg-white'
        } shadow`}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Recent Appointments
          </h2>
          <button
            onClick={() => navigate('/doctor/appointments')}
            className="text-primary-600 hover:text-primary-700 flex items-center gap-2 text-sm font-medium"
          >
            View All <FaArrowRight className="w-4 h-4" />
          </button>
        </div>

        {recentAppointments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                  <th className={`text-left py-3 px-4 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    Patient Name
                  </th>
                  <th className={`text-left py-3 px-4 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    Date & Time
                  </th>
                  <th className={`text-left py-3 px-4 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    Type
                  </th>
                  <th className={`text-left py-3 px-4 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((appointment) => (
                  <tr
                    key={appointment._id}
                    className={`border-b ${isDark ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-200 hover:bg-gray-50'} transition-colors`}
                  >
                    <td className={`py-4 px-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {appointment.patient?.firstName} {appointment.patient?.lastName || 'N/A'}
                    </td>
                    <td className={`py-4 px-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {new Date(appointment.appointmentDate).toLocaleDateString()}{' '}
                      {appointment.timeSlot || 'N/A'}
                    </td>
                    <td className={`py-4 px-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {appointment.type || 'General'}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          appointment.status === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : appointment.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <FaCalendarAlt className={`mx-auto w-12 h-12 ${isDark ? 'text-gray-600' : 'text-gray-300'} mb-3`} />
            <p className={`${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              No appointments scheduled yet
            </p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => navigate('/doctor/schedule')}
          className={`p-6 rounded-lg transition-all ${
            isDark
              ? 'bg-gray-800 hover:bg-gray-700 text-white'
              : 'bg-primary-50 hover:bg-primary-100 text-primary-700'
          } border border-primary-200`}
        >
          <FaClock className="w-6 h-6 mb-2" />
          <h3 className="font-semibold">Manage Schedule</h3>
          <p className="text-sm mt-1">Set your availability</p>
        </button>

        <button
          onClick={() => navigate('/doctor/appointments')}
          className={`p-6 rounded-lg transition-all ${
            isDark
              ? 'bg-gray-800 hover:bg-gray-700 text-white'
              : 'bg-green-50 hover:bg-green-100 text-green-700'
          } border border-green-200`}
        >
          <FaCalendarAlt className="w-6 h-6 mb-2" />
          <h3 className="font-semibold">View Appointments</h3>
          <p className="text-sm mt-1">Manage all appointments</p>
        </button>

        <button
          onClick={() => navigate('/forum')}
          className={`p-6 rounded-lg transition-all ${
            isDark
              ? 'bg-gray-800 hover:bg-gray-700 text-white'
              : 'bg-purple-50 hover:bg-purple-100 text-purple-700'
          } border border-purple-200`}
        >
          <FaClipboardList className="w-6 h-6 mb-2" />
          <h3 className="font-semibold">Community Forum</h3>
          <p className="text-sm mt-1">Help patients & peers</p>
        </button>
      </div>
    </div>
  );
};

export default DoctorDashboard;
