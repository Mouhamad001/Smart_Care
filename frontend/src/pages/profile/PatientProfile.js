import React, { useState, useEffect, useCallback } from 'react';
import {
  FaEnvelope,
  FaPhone,
  FaCalendar,
  FaEdit,
  FaTimes,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const PatientProfile = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [patient, setPatient] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    bloodType: '',
    allergies: '',
    chronicDiseases: [],
  });
  const [newDisease, setNewDisease] = useState('');

  const fetchPatientProfile = useCallback(async () => {
    try {
      setLoading(true);
      // In a real app, this would fetch from the API
      // For now, using mock data but structure ready for API integration
      const mockPatient = {
        firstName: user?.firstName || 'Jane',
        lastName: user?.lastName || 'Doe',
        email: user?.email || 'jane.doe@example.com',
        phone: user?.phone || '+1-XXX-XXX-XXXX',
        dateOfBirth: '1990-05-15',
        bloodType: 'O+',
        allergies: 'Penicillin',
        chronicDiseases: ['Type 2 Diabetes', 'Hypertension'],
      };
      setPatient(mockPatient);
      setFormData(mockPatient);
    } catch (error) {
      console.error('Failed to fetch patient profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchPatientProfile();
  }, [fetchPatientProfile]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddDisease = () => {
    if (newDisease.trim()) {
      setFormData((prev) => ({
        ...prev,
        chronicDiseases: [...prev.chronicDiseases, newDisease],
      }));
      setNewDisease('');
    }
  };

  const handleRemoveDisease = (index) => {
    setFormData((prev) => ({
      ...prev,
      chronicDiseases: prev.chronicDiseases.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      // API call would go here
      // await api.put('/profile/patient', formData);
      setPatient(formData);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading profile...</div>;
  }

  if (!patient) {
    return <div className="text-center py-12">Failed to load profile</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-800 h-32"></div>

        {/* Profile Content */}
        <div className="px-6 pb-6">
          {/* Profile Header */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-16 mb-6">
            <div className="flex items-end gap-4">
              <div className="w-32 h-32 bg-green-100 rounded-lg border-4 border-white flex items-center justify-center">
                <span className="text-5xl font-bold text-green-600">
                  {formData.firstName[0]}
                  {formData.lastName[0]}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {formData.firstName} {formData.lastName}
                </h1>
                <p className="text-green-600 font-medium">Patient</p>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="mt-4 md:mt-0 flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              <FaEdit /> {isEditing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Blood Type
                  </label>
                  <select
                    name="bloodType"
                    value={formData.bloodType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">Select Blood Type</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>

              {/* Allergies */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Allergies
                </label>
                <input
                  type="text"
                  name="allergies"
                  value={formData.allergies}
                  onChange={handleInputChange}
                  placeholder="e.g., Penicillin, Peanuts, etc."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Chronic Diseases */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chronic Diseases
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newDisease}
                    onChange={(e) => setNewDisease(e.target.value)}
                    placeholder="Add chronic disease"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    onKeyPress={(e) =>
                      e.key === 'Enter' &&
                      (e.preventDefault(), handleAddDisease())
                    }
                  />
                  <button
                    type="button"
                    onClick={handleAddDisease}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.chronicDiseases.map((disease, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg"
                    >
                      <span className="text-red-900">{disease}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDisease(idx)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <FaTimes />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-medium disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData(patient);
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Personal Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <FaEnvelope className="text-green-600 text-xl" />
                    <div>
                      <p className="text-gray-600 text-sm">Email</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {patient.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <FaPhone className="text-green-600 text-xl" />
                    <div>
                      <p className="text-gray-600 text-sm">Phone</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {patient.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <FaCalendar className="text-green-600 text-xl" />
                    <div>
                      <p className="text-gray-600 text-sm">Date of Birth</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {patient.dateOfBirth}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-gray-600 text-sm">Blood Type</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {patient.bloodType}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-600 text-sm">Allergies</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {patient.allergies || 'None reported'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Health Info */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Chronic Diseases
                </h2>
                {patient.chronicDiseases &&
                patient.chronicDiseases.length > 0 ? (
                  <div className="space-y-2">
                    {patient.chronicDiseases.map((disease, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-900"
                      >
                        {disease}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">No chronic diseases reported</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
