import React, { useState, useEffect } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const DoctorAvailabilityCalendar = ({ doctorId, onDaySelect, onTimeSlotSelect }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [doctorSchedule, setDoctorSchedule] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Fetch doctor's working days schedule
  useEffect(() => {
    if (doctorId) {
      fetchDoctorSchedule();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId]);

  const fetchDoctorSchedule = async () => {
    try {
      setLoadingSchedule(true);
      const response = await fetch(`/api/doctors/${doctorId}/schedule`);
      if (response.ok) {
        const data = await response.json();
        // Convert schedule to a map: { dayOfWeek: { startTime, endTime } }
        const scheduleMap = {};
        if (data.data && Array.isArray(data.data)) {
          data.data.forEach(slot => {
            scheduleMap[slot.dayOfWeek] = {
              startTime: slot.startTime,
              endTime: slot.endTime,
            };
          });
        }
        setDoctorSchedule(scheduleMap);
      }
    } catch (error) {
      console.error('Failed to fetch doctor schedule:', error);
    } finally {
      setLoadingSchedule(false);
    }
  };

  const getDayOfWeek = (date) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  };

  const isWorkingDay = (date) => {
    const dayOfWeek = getDayOfWeek(date);
    return doctorSchedule.hasOwnProperty(dayOfWeek);
  };

  const fetchTimeSlots = async (date) => {
    try {
      setLoadingSlots(true);
      const dateString = date.toISOString().split('T')[0];
      const response = await fetch(`/api/doctors/${doctorId}/available-slots?date=${dateString}`);
      if (response.ok) {
        const data = await response.json();
        setAvailableSlots(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch available slots:', error);
      setAvailableSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleDayClick = (day) => {
    const selectedDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    
    // Don't allow selecting past dates
    if (selectedDay < new Date()) {
      return;
    }

    // Only allow selecting working days
    if (!isWorkingDay(selectedDay)) {
      return;
    }

    setSelectedDate(selectedDay);
    onDaySelect(selectedDay);
    fetchTimeSlots(selectedDay);
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const days = [];

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="p-2 text-center text-gray-300"></div>
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const isToday = date.toDateString() === new Date().toDateString();
      const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
      const isPast = date < new Date() && !isToday;
      const isWorking = isWorkingDay(date);

      days.push(
        <button
          key={day}
          type="button"
          onClick={() => handleDayClick(day)}
          disabled={isPast || !isWorking}
          className={`
            p-3 text-center rounded-lg font-medium transition-all duration-200
            ${isPast ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}
            ${isWorking && !isPast ? 'bg-green-100 text-green-800 hover:bg-green-200 hover:scale-105' : ''}
            ${!isWorking && !isPast ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}
            ${isSelected ? 'bg-blue-600 text-white ring-2 ring-blue-400' : ''}
            ${isToday ? 'ring-2 ring-yellow-400' : ''}
          `}
        >
          {day}
        </button>
      );
    }

    return days;
  };

  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-white rounded-lg shadow p-6 animate-slideInUp">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Appointment Date</h3>

      {loadingSchedule ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          {/* Calendar Header */}
          <div className="flex justify-between items-center mb-6">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FaChevronLeft className="text-gray-600" />
            </button>
            <h4 className="text-lg font-semibold text-gray-900 min-w-max">{monthName}</h4>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FaChevronRight className="text-gray-600" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-2 text-center font-semibold text-gray-600 text-sm">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2 mb-6">
            {renderCalendar()}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
              <span className="text-sm text-gray-700">Working Day</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded"></div>
              <span className="text-sm text-gray-700">Not Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-100 border-2 border-yellow-400 rounded"></div>
              <span className="text-sm text-gray-700">Today</span>
            </div>
          </div>

          {/* Time Slots Selection */}
          {selectedDate && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200 animate-slideInUp">
              <h4 className="font-semibold text-gray-900 mb-4">
                Available slots for {selectedDate.toDateString()}
              </h4>

              {loadingSlots ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
              ) : availableSlots.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {availableSlots.map((slot, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => onTimeSlotSelect(slot)}
                      className="p-3 bg-white border-2 border-blue-300 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all duration-200 transform hover:scale-105 font-medium"
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-600">No available slots for this day</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DoctorAvailabilityCalendar;
