const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const { ValidationError, NotFoundError, AuthorizationError, ConflictError } = require('../utils/errors');
const { logger } = require('../utils/logger');

// Validation rules
const bookAppointmentValidation = [
  require('express-validator').body('doctorId').isMongoId(),
  require('express-validator').body('appointmentDate').isISO8601(),
  require('express-validator').body('timeSlot').isIn([
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
  ]),
  require('express-validator').body('reasonForVisit').isLength({ min: 10, max: 500 })
];

const updateAppointmentValidation = [
  require('express-validator').param('id').isMongoId(),
  require('express-validator').body('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed']),
  require('express-validator').body('diagnosis').optional().isLength({ max: 2000 }),
  require('express-validator').body('notes').optional().isLength({ max: 2000 }),
  require('express-validator').body('prescription').optional().isArray()
];

// @desc    Book appointment
// @route   POST /api/appointments
// @access  Private (Patient only)
const bookAppointment = asyncHandler(async (req, res) => {
  const errors = require('express-validator').validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError('Validation failed');
  }

  const { doctorId, appointmentDate, timeSlot, reasonForVisit, symptoms } = req.body;

  // Verify doctor exists and is a doctor
  const doctor = await User.findById(doctorId);
  if (!doctor || doctor.role !== 'doctor') {
    throw new NotFoundError('Doctor not found');
  }

  // Check if appointment date is in the future
  const appointmentDateTime = new Date(appointmentDate);
  if (appointmentDateTime <= new Date()) {
    throw new ValidationError('Appointment date must be in the future');
  }

  // Check if time slot is available
  const availableSlots = await Appointment.getAvailableSlots(doctorId, appointmentDate);
  if (!availableSlots.includes(timeSlot)) {
    throw new ConflictError('This time slot is not available');
  }

  // Create appointment
  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctorId,
    appointmentDate: appointmentDateTime,
    timeSlot,
    reasonForVisit,
    symptoms
  });

  // Populate doctor and patient details
  await appointment.populate('patient', 'firstName lastName email phone');
  await appointment.populate('doctor', 'firstName lastName email phone specialization');

  logger.info(`Appointment booked: ${appointment._id} by patient ${req.user.email}`);

  res.status(201).json({
    success: true,
    data: {
      appointment
    }
  });
});

// @desc    Get appointments
// @route   GET /api/appointments
// @access  Private
const getAppointments = asyncHandler(async (req, res) => {
  const {
    status,
    dateFrom,
    dateTo,
    page = 1,
    limit = 10,
    sortBy = 'appointmentDate',
    sortOrder = 'asc'
  } = req.query;

  // Build query based on user role
  let query = {};
  if (req.user.role === 'patient') {
    query.patient = req.user._id;
  } else if (req.user.role === 'doctor') {
    query.doctor = req.user._id;
  }
  // Admin can see all appointments

  // Add filters
  if (status) {
    query.status = status;
  }

  if (dateFrom || dateTo) {
    query.appointmentDate = {};
    if (dateFrom) query.appointmentDate.$gte = new Date(dateFrom);
    if (dateTo) query.appointmentDate.$lte = new Date(dateTo);
  }

  // Build sort object
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Execute query with pagination
  const appointments = await Appointment.find(query)
    .populate('patient', 'firstName lastName email phone')
    .populate('doctor', 'firstName lastName email phone specialization')
    .sort(sort)
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Appointment.countDocuments(query);

  res.json({
    success: true,
    data: {
      appointments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('patient', 'firstName lastName email phone dateOfBirth')
    .populate('doctor', 'firstName lastName email phone specialization');

  if (!appointment) {
    throw new NotFoundError('Appointment not found');
  }

  // Check if user has permission to view this appointment
  if (req.user.role === 'patient' && appointment.patient._id.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to view this appointment');
  }

  if (req.user.role === 'doctor' && appointment.doctor._id.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to view this appointment');
  }

  res.json({
    success: true,
    data: {
      appointment
    }
  });
});

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const errors = require('express-validator').validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError('Validation failed');
  }

  const { status, diagnosis, notes, prescription } = req.body;

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw new NotFoundError('Appointment not found');
  }

  // Check permissions
  if (req.user.role === 'patient' && appointment.patient.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to update this appointment');
  }

  if (req.user.role === 'doctor' && appointment.doctor.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to update this appointment');
  }

  // Patients can only cancel appointments
  if (req.user.role === 'patient' && status && status !== 'cancelled') {
    throw new AuthorizationError('Patients can only cancel appointments');
  }

  // Doctors can update status to confirmed, completed, and add medical notes
  if (req.user.role === 'doctor' && status && !['confirmed', 'completed'].includes(status)) {
    throw new AuthorizationError('Doctors can only confirm or complete appointments');
  }

  // Update appointment
  const updateData = {};
  if (status) updateData.status = status;
  if (diagnosis !== undefined) updateData.diagnosis = diagnosis;
  if (notes !== undefined) updateData.notes = notes;
  if (prescription !== undefined) updateData.prescription = prescription;

  const updatedAppointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  ).populate('patient', 'firstName lastName email phone')
   .populate('doctor', 'firstName lastName email phone specialization');

  logger.info(`Appointment updated: ${appointment._id} by ${req.user.email}`);

  res.json({
    success: true,
    data: {
      appointment: updatedAppointment
    }
  });
});

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:id
// @access  Private
const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw new NotFoundError('Appointment not found');
  }

  // Check permissions
  if (req.user.role === 'patient' && appointment.patient.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to cancel this appointment');
  }

  if (req.user.role === 'doctor' && appointment.doctor.toString() !== req.user._id.toString()) {
    throw new AuthorizationError('Not authorized to cancel this appointment');
  }

  // Check if appointment can be cancelled (24 hours rule)
  if (!appointment.canBeCancelled()) {
    throw new ValidationError('Appointments can only be cancelled at least 24 hours in advance');
  }

  appointment.status = 'cancelled';
  await appointment.save();

  logger.info(`Appointment cancelled: ${appointment._id} by ${req.user.email}`);

  res.json({
    success: true,
    message: 'Appointment cancelled successfully'
  });
});

// @desc    Get doctor availability
// @route   GET /api/appointments/availability/:doctorId
// @access  Private
const getDoctorAvailability = asyncHandler(async (req, res) => {
  const { date } = req.query;
  const { doctorId } = req.params;

  if (!date) {
    throw new ValidationError('Date parameter is required');
  }

  // Verify doctor exists
  const doctor = await User.findById(doctorId);
  if (!doctor || doctor.role !== 'doctor') {
    throw new NotFoundError('Doctor not found');
  }

  const availableSlots = await Appointment.getAvailableSlots(doctorId, new Date(date));

  res.json({
    success: true,
    data: {
      doctor: {
        id: doctor._id,
        name: doctor.fullName,
        specialization: doctor.specialization
      },
      date,
      availableSlots
    }
  });
});

// @desc    Get upcoming appointments
// @route   GET /api/appointments/upcoming
// @access  Private
const getUpcomingAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.getUpcomingAppointments(
    req.user._id,
    req.user.role,
    req.query.limit
  );

  res.json({
    success: true,
    data: {
      appointments
    }
  });
});

module.exports = {
  bookAppointment,
  getAppointments,
  getAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getDoctorAvailability,
  getUpcomingAppointments,
  bookAppointmentValidation,
  updateAppointmentValidation
};