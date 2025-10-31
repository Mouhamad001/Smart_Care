import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendar, FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import api from '../../utils/api';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, upcoming, past, cancelled

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/appointments');
      // Handle different API response structures
      // Response can be: { data: { appointments: [...] } } or { data: [...] }
      let appointments = [];
      if (response.data?.data?.appointments) {
        appointments = response.data.data.appointments;
      } else if (response.data?.data) {
        appointments = response.data.data;
      } else if (response.data?.appointments) {
        appointments = response.data.appointments;
      } else if (Array.isArray(response.data)) {
        appointments = response.data;
      }
      setAppointments(Array.isArray(appointments) ? appointments : []);
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString || 'N/A';
    }
  };

  const getFilteredAppointments = () => {
    if (!Array.isArray(appointments)) return [];
    
    return appointments.filter((appointment) => {
      if (filter === 'all') return true;
      
      const appointmentDate = new Date(appointment.appointmentDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      switch (filter) {
        case 'upcoming':
          return appointment.status !== 'cancelled' && appointment.status !== 'completed' && appointmentDate >= today;
        case 'past':
          return appointmentDate < today || appointment.status === 'completed';
        case 'cancelled':
          return appointment.status === 'cancelled';
        default:
          return true;
      }
    });
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await api.put(`/appointments/${appointmentId}`, {
        status: 'cancelled',
      });
      // Refresh the appointments list
      fetchAppointments();
    } catch (error) {
      console.error('Failed to cancel appointment:', error);
      alert('Failed to cancel appointment. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12 min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
        <Link
          to="/book-appointment"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Book New Appointment
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {['all', 'upcoming', 'past', 'cancelled'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              filter === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {getFilteredAppointments().length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg animate-fadeIn">
            <FaCalendar className="mx-auto text-4xl text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">No appointments found</p>
          </div>
        ) : (
          getFilteredAppointments().map((appointment, index) => (
            <div
              key={appointment._id}
              className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow duration-300 border-l-4 border-blue-500 animate-slideInUp"
              style={{
                animationDelay: `${index * 50}ms`,
              }}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-100 p-3 rounded-lg transform hover:scale-110 transition-transform duration-300">
                    <FaCalendar className="text-blue-600 text-xl" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {appointment.doctor?.specialization || 'General'}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                    appointment.status
                  )} transform hover:scale-105 transition-transform duration-200`}
                >
                  {appointment.status}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="flex items-center gap-2 text-gray-700">
                  <FaCalendar className="text-gray-400" />
                  <span>{formatDate(appointment.appointmentDate)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <FaClock className="text-gray-400" />
                  <span>{appointment.timeSlot || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <FaMapMarkerAlt className="text-gray-400" />
                  <span>{appointment.doctor?.location || 'Clinic'}</span>
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  Reason: {appointment.reasonForVisit || 'N/A'}
                </div>
              </div>

              <div className="flex gap-2">
                <button className="px-4 py-2 text-blue-600 border border-blue-600 rounded hover:bg-blue-50 transition-colors duration-200 transform hover:scale-105">
                  View Details
                </button>
                {appointment.status === 'pending' && (
                  <button
                    onClick={() => handleCancelAppointment(appointment._id)}
                    className="px-4 py-2 text-red-600 border border-red-600 rounded hover:bg-red-50 transition-colors duration-200 transform hover:scale-105"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Appointments;
