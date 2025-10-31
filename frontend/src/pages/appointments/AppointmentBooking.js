import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaUserMd } from 'react-icons/fa';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import DoctorAvailabilityCalendar from '../../components/appointments/DoctorAvailabilityCalendar';

const AppointmentBooking = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preSelectedDoctorId = searchParams.get('doctorId');

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [formData, setFormData] = useState({
    doctorId: preSelectedDoctorId || '',
    appointmentDate: '',
    timeSlot: '',
    reasonForVisit: '',
    additionalNotes: ''
  });
  const [loading, setLoading] = useState(false);

  // Fetch doctors on component mount
  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const response = await api.get('/doctors');
      const data = response.data?.data || response.data || [];
      setDoctors(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
      toast.error('Failed to load doctors list');
      setDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.doctorId) {
      toast.error('Please select a doctor');
      return;
    }

    setLoading(true);

    try {
      await api.post('/appointments', formData);
      toast.success('Appointment booked successfully!');
      navigate('/appointments');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to book appointment';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const selectedDoctor = doctors.find(doc => doc._id === formData.doctorId);

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-8 animate-fadeIn">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Book an Appointment</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Doctor Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaUserMd className="inline mr-2" />
            Select Doctor
          </label>
          {loadingDoctors ? (
            <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading doctors...</span>
            </div>
          ) : (
            <select
              name="doctorId"
              value={formData.doctorId}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">Choose a doctor...</option>
              {doctors.length > 0 ? (
                doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization || 'General'}
                  </option>
                ))
              ) : (
                <option disabled>No doctors available</option>
              )}
            </select>
          )}
        </div>

        {/* Selected Doctor Info */}
        {selectedDoctor && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 animate-slideInUp">
            <p className="text-sm text-gray-700">
              <strong>Selected Doctor:</strong> Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              <strong>Specialization:</strong> {selectedDoctor.specialization || 'General'}
            </p>
            {selectedDoctor.location && (
              <p className="text-sm text-gray-600 mt-1">
                <strong>Location:</strong> {selectedDoctor.location}
              </p>
            )}
          </div>
        )}

        {/* Date and Time Selection with Calendar */}
        {formData.doctorId && (
          <DoctorAvailabilityCalendar
            doctorId={formData.doctorId}
            onDaySelect={(date) => {
              const dateString = date.toISOString().split('T')[0];
              setFormData(prev => ({
                ...prev,
                appointmentDate: dateString
              }));
            }}
            onTimeSlotSelect={(slot) => {
              setFormData(prev => ({
                ...prev,
                timeSlot: slot
              }));
            }}
          />
        )}

        {/* Manual Date/Time Fallback (if needed) */}
        {!formData.doctorId && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
            Please select a doctor first to view their availability calendar
          </div>
        )}

        {/* Reason for Visit */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Visit</label>
          <input
            type="text"
            name="reasonForVisit"
            value={formData.reasonForVisit}
            onChange={handleChange}
            placeholder="e.g., Regular checkup, Pain consultation"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
          <textarea
            name="additionalNotes"
            value={formData.additionalNotes}
            onChange={handleChange}
            placeholder="Any additional information..."
            rows="4"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* Form Actions */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading || loadingDoctors}
            className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 transition-all duration-200 transform hover:scale-105 font-medium shadow-md hover:shadow-lg"
          >
            {loading ? 'Booking...' : 'Book Appointment'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/appointments')}
            className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AppointmentBooking;
