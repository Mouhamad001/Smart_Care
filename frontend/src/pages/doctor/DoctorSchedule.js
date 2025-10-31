import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import api from '../../utils/api';
import { FaClock, FaPlus, FaTrash, FaCalendarAlt, FaEdit } from 'react-icons/fa';
import toast from 'react-hot-toast';

const DoctorSchedule = () => {
  const { isDark } = useTheme();
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    dayOfWeek: 'Monday',
    startTime: '09:00',
    endTime: '17:00',
    maxSlots: 10,
  });
  const [editFormData, setEditFormData] = useState({
    startTime: '',
    endTime: '',
    maxSlots: 1,
  });

  const daysOfWeek = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      const response = await api.get('/doctor/schedule');
      setSchedule(response.data?.data || []);
    } catch (error) {
      console.error('Failed to fetch schedule:', error);
      toast.error('Failed to load schedule');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();

    if (!formData.dayOfWeek || !formData.startTime || !formData.endTime || !formData.maxSlots) {
      toast.error('Please fill in all fields');
      return;
    }

    if (formData.startTime >= formData.endTime) {
      toast.error('End time must be after start time');
      return;
    }

    if (formData.maxSlots < 1 || formData.maxSlots > 100) {
      toast.error('Available slots must be between 1 and 100');
      return;
    }

    try {
      await api.post('/doctor/schedule', formData);
      toast.success('Schedule added successfully');
      setFormData({
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '17:00',
        maxSlots: 10,
      });
      setShowAddForm(false);
      fetchSchedule();
    } catch (error) {
      console.error('Failed to add schedule:', error);
      toast.error(error.response?.data?.error?.message || 'Failed to add schedule');
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this schedule? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      await api.delete(`/doctor/schedule/${scheduleId}`);
      toast.success('Schedule deleted successfully');
      fetchSchedule();
    } catch (error) {
      console.error('Failed to delete schedule:', error);
      toast.error('Failed to delete schedule');
    }
  };

  const handleStartEdit = (scheduleItem) => {
    setEditingId(scheduleItem._id);
    setEditFormData({
      startTime: scheduleItem.startTime,
      endTime: scheduleItem.endTime,
      maxSlots: scheduleItem.maxSlots || 1,
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditFormData({
      startTime: '',
      endTime: '',
      maxSlots: 1,
    });
  };

  const handleUpdateSchedule = async (scheduleId) => {
    if (!editFormData.startTime || !editFormData.endTime || !editFormData.maxSlots) {
      toast.error('Please fill in all fields');
      return;
    }

    if (editFormData.startTime >= editFormData.endTime) {
      toast.error('End time must be after start time');
      return;
    }

    if (editFormData.maxSlots < 1 || editFormData.maxSlots > 100) {
      toast.error('Available slots must be between 1 and 100');
      return;
    }

    try {
      await api.patch(`/doctor/schedule/${scheduleId}`, {
        startTime: editFormData.startTime,
        endTime: editFormData.endTime,
        maxSlots: editFormData.maxSlots,
      });
      toast.success('Schedule updated successfully');
      setEditingId(null);
      fetchSchedule();
    } catch (error) {
      console.error('Failed to update schedule:', error);
      toast.error(error.response?.data?.error?.message || 'Failed to update schedule');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Group schedule by day
  const scheduleByDay = {};
  daysOfWeek.forEach((day) => {
    scheduleByDay[day] = schedule.filter((s) => s.dayOfWeek === day);
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex justify-between items-start md:items-center gap-4 flex-col md:flex-row">
        <div>
          <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Your Schedule
          </h1>
          <p className={`mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Manage your availability and working hours
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={`px-6 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
            showAddForm
              ? isDark
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-red-100 text-red-700 hover:bg-red-200'
              : isDark
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-primary-600 hover:bg-primary-700 text-white'
          }`}
        >
          <FaPlus className="w-4 h-4" />
          {showAddForm ? 'Cancel' : 'Add Schedule'}
        </button>
      </div>

      {/* Add Schedule Form */}
      {showAddForm && (
        <div className={`p-6 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <h2 className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Add New Schedule
          </h2>
          <form onSubmit={handleAddSchedule} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Day of Week */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Day of Week
                </label>
                <select
                  value={formData.dayOfWeek}
                  onChange={(e) =>
                    setFormData({ ...formData, dayOfWeek: e.target.value })
                  }
                  className={`w-full px-4 py-2 rounded-lg border ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-primary-500`}
                >
                  {daysOfWeek.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Time */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Start Time
                </label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) =>
                    setFormData({ ...formData, startTime: e.target.value })
                  }
                  className={`w-full px-4 py-2 rounded-lg border ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-primary-500`}
                />
              </div>

              {/* End Time */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  End Time
                </label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) =>
                    setFormData({ ...formData, endTime: e.target.value })
                  }
                  className={`w-full px-4 py-2 rounded-lg border ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-primary-500`}
                />
              </div>

              {/* Max Slots */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Available Slots
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={formData.maxSlots}
                  onChange={(e) =>
                    setFormData({ ...formData, maxSlots: parseInt(e.target.value) || 1 })
                  }
                  className={`w-full px-4 py-2 rounded-lg border ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-primary-500`}
                />
                <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  How many appointments can you take in this time?
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-all"
              >
                Save Schedule
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  isDark
                    ? 'bg-gray-700 hover:bg-gray-600 text-white'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                }`}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Schedule List */}
      {schedule.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {daysOfWeek.map((day) => (
            <div
              key={day}
              className={`rounded-lg p-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow hover:shadow-lg transition-shadow`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {day}
                </h3>
              </div>

              {scheduleByDay[day].length > 0 ? (
                <div className="space-y-3">
                  {scheduleByDay[day].map((item) => (
                    <div
                      key={item._id}
                      className={`p-4 rounded-lg ${
                        isDark ? 'bg-gray-700' : 'bg-gray-50'
                      }`}
                    >
                      {editingId === item._id ? (
                        // Edit Mode
                        <div className="space-y-3">
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Start Time
                              </label>
                              <input
                                type="time"
                                value={editFormData.startTime}
                                onChange={(e) =>
                                  setEditFormData({
                                    ...editFormData,
                                    startTime: e.target.value,
                                  })
                                }
                                className={`w-full px-2 py-1 rounded text-sm border ${
                                  isDark
                                    ? 'bg-gray-600 border-gray-500 text-white'
                                    : 'bg-white border-gray-300 text-gray-900'
                                } focus:outline-none focus:ring-2 focus:ring-primary-500`}
                              />
                            </div>
                            <div>
                              <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                End Time
                              </label>
                              <input
                                type="time"
                                value={editFormData.endTime}
                                onChange={(e) =>
                                  setEditFormData({
                                    ...editFormData,
                                    endTime: e.target.value,
                                  })
                                }
                                className={`w-full px-2 py-1 rounded text-sm border ${
                                  isDark
                                    ? 'bg-gray-600 border-gray-500 text-white'
                                    : 'bg-white border-gray-300 text-gray-900'
                                } focus:outline-none focus:ring-2 focus:ring-primary-500`}
                              />
                            </div>
                            <div>
                              <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Available Slots
                              </label>
                              <input
                                type="number"
                                min="1"
                                max="100"
                                value={editFormData.maxSlots}
                                onChange={(e) =>
                                  setEditFormData({
                                    ...editFormData,
                                    maxSlots: parseInt(e.target.value) || 1,
                                  })
                                }
                                className={`w-full px-2 py-1 rounded text-sm border ${
                                  isDark
                                    ? 'bg-gray-600 border-gray-500 text-white'
                                    : 'bg-white border-gray-300 text-gray-900'
                                } focus:outline-none focus:ring-2 focus:ring-primary-500`}
                              />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateSchedule(item._id)}
                              className="flex-1 px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium transition-all"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEdit}
                              className={`flex-1 px-3 py-1 rounded text-sm font-medium transition-all ${
                                isDark
                                  ? 'bg-gray-600 hover:bg-gray-500 text-white'
                                  : 'bg-gray-300 hover:bg-gray-400 text-gray-900'
                              }`}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <FaClock className={`w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                            <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                              {item.startTime} - {item.endTime}
                            </span>
                          </div>
                          <div className={`p-3 rounded ${isDark ? 'bg-gray-600' : 'bg-blue-50'}`}>
                            <p className={`text-sm ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                              <strong>Available Slots:</strong> {item.maxSlots}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleStartEdit(item)}
                              className="flex-1 px-3 py-1 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-all flex items-center justify-center gap-1"
                            >
                              <FaEdit className="w-3 h-3" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteSchedule(item._id)}
                              className="flex-1 px-3 py-1 text-sm font-medium bg-red-600 hover:bg-red-700 text-white rounded transition-all flex items-center justify-center gap-1"
                            >
                              <FaTrash className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`text-center py-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  <p className="text-sm">Not available</p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className={`p-12 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-white'} text-center shadow`}>
          <FaCalendarAlt className={`mx-auto w-12 h-12 ${isDark ? 'text-gray-600' : 'text-gray-300'} mb-3`} />
          <p className={`${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            No schedule added yet. Click "Add Schedule" to set your availability.
          </p>
        </div>
      )}

      {/* Info Box */}
      <div className={`p-4 rounded-lg border-l-4 ${
        isDark
          ? 'bg-blue-900 border-blue-500 text-blue-100'
          : 'bg-blue-50 border-blue-500 text-blue-800'
      }`}>
        <p className="text-sm">
          💡 <strong>Tip:</strong> Set your working hours so patients can easily book appointments during your availability.
        </p>
      </div>
    </div>
  );
};

export default DoctorSchedule;
