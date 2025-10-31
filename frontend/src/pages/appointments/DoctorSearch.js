import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaSearch,
  FaStar,
  FaMapMarkerAlt,
  FaBriefcase,
  FaPhone,
} from 'react-icons/fa';
import api from '../../utils/api';

const DoctorSearch = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    specialty: '',
    location: '',
    rating: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await api.get('/doctors');
      // Handle different API response structures
      const data = response.data?.data || response.data || [];
      setDoctors(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value,
    }));
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredDoctors = Array.isArray(doctors)
    ? doctors.filter((doctor) => {
        const fullName = `${doctor.firstName || ''} ${doctor.lastName || ''}`.toLowerCase();
        const matchesSearch = fullName.includes(searchTerm.toLowerCase());
        const matchesSpecialty = filters.specialty === '' || 
          (doctor.specialization && doctor.specialization.toLowerCase().includes(filters.specialty.toLowerCase()));
        const matchesLocation = filters.location === '' || 
          (doctor.location && doctor.location.toLowerCase().includes(filters.location.toLowerCase()));
        const matchesRating = filters.rating === 0 || (doctor.rating || 0) >= filters.rating;

        return matchesSearch && matchesSpecialty && matchesLocation && matchesRating;
      })
    : [];

  const handleBookAppointment = (doctorId) => {
    navigate(`/appointments/book?doctorId=${doctorId}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12 min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <h1 className="text-3xl font-bold text-gray-900">Find a Doctor</h1>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow p-6 space-y-4 animate-slideInDown">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FaSearch className="inline mr-2" />
              Doctor Name
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search by name..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FaBriefcase className="inline mr-2" />
              Specialty
            </label>
            <select
              name="specialty"
              value={filters.specialty}
              onChange={handleFilterChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">All Specialties</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Dermatology">Dermatology</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="General">General</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FaMapMarkerAlt className="inline mr-2" />
              Location
            </label>
            <input
              type="text"
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
              placeholder="Search by location..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FaStar className="inline mr-2" />
              Rating
            </label>
            <select
              name="rating"
              value={filters.rating}
              onChange={handleFilterChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="0">All Ratings</option>
              <option value="3">3+ Stars</option>
              <option value="4">4+ Stars</option>
              <option value="5">5 Stars</option>
            </select>
          </div>
        </div>

        {filteredDoctors.length > 0 && (
          <div className="text-sm text-gray-600 pt-2">
            Found <span className="font-semibold text-blue-600">{filteredDoctors.length}</span> doctor(s) matching your criteria
          </div>
        )}
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-gray-50 rounded-lg animate-fadeIn">
            <FaSearch className="mx-auto text-4xl text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">
              {doctors.length === 0 ? 'No doctors available' : 'No doctors found matching your criteria'}
            </p>
          </div>
        ) : (
          filteredDoctors.map((doctor, index) => (
            <div
              key={doctor._id}
              className="bg-white rounded-lg shadow hover:shadow-xl transition-all duration-300 p-6 transform hover:scale-105 animate-slideInUp border border-gray-100"
              style={{
                animationDelay: `${index * 50}ms`,
              }}
            >
              <div className="text-center mb-4">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full mx-auto mb-4 flex items-center justify-center shadow-md transform hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl font-bold text-blue-600">
                    {doctor.firstName?.[0]}
                    {doctor.lastName?.[0]}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Dr. {doctor.firstName} {doctor.lastName}
                </h3>
                <p className="text-sm text-gray-600">{doctor.specialization || 'General'}</p>
              </div>

              <div className="space-y-3 text-sm text-gray-600 mb-4">
                <div className="flex items-center justify-center gap-2">
                  <FaStar className="text-yellow-400" />
                  <span className="font-medium">{doctor.rating || 4.5} / 5.0</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <FaMapMarkerAlt className="text-gray-400" />
                  <span>{doctor.location || 'City Clinic'}</span>
                </div>
                {doctor.phone && (
                  <div className="flex items-center justify-center gap-2">
                    <FaPhone className="text-gray-400" />
                    <span>{doctor.phone}</span>
                  </div>
                )}
              </div>

              <button 
                onClick={() => handleBookAppointment(doctor._id)}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 transform hover:scale-105 font-medium shadow-md hover:shadow-lg"
              >
                Book Appointment
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DoctorSearch;
