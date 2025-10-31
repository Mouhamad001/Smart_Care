const DoctorSchedule = require('../models/DoctorSchedule');
const { asyncHandler } = require('../middleware/errorHandler');
const { ValidationError, NotFoundError, ConflictError } = require('../utils/errors');
const { logger } = require('../utils/logger');

// @desc    Get doctor's schedule
// @route   GET /api/doctor/schedule
// @access  Private (Doctor only)
const getDoctorSchedule = asyncHandler(async (req, res) => {
  const doctorId = req.user._id;

  const schedule = await DoctorSchedule.find({
    doctor: doctorId,
    isActive: true,
  }).sort({ dayOfWeek: 1 });

  res.json({
    success: true,
    data: schedule,
  });
});

// @desc    Add schedule slot
// @route   POST /api/doctor/schedule
// @access  Private (Doctor only)
const addScheduleSlot = asyncHandler(async (req, res) => {
  const { dayOfWeek, startTime, endTime } = req.body;
  const doctorId = req.user._id;

  // Validate required fields
  if (!dayOfWeek || !startTime || !endTime) {
    throw new ValidationError('Day, start time, and end time are required');
  }

  // Validate day of week
  const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  if (!validDays.includes(dayOfWeek)) {
    throw new ValidationError('Invalid day of week');
  }

  // Validate time format
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
    throw new ValidationError('Time must be in HH:mm format');
  }

  // Validate end time is after start time
  if (startTime >= endTime) {
    throw new ValidationError('End time must be after start time');
  }

  // Check if schedule already exists for this day
  const existingSchedule = await DoctorSchedule.findOne({
    doctor: doctorId,
    dayOfWeek,
  });

  if (existingSchedule && existingSchedule.isActive) {
    throw new ConflictError(`Schedule already exists for ${dayOfWeek}`);
  }

  // If soft-deleted, reactivate
  if (existingSchedule && !existingSchedule.isActive) {
    existingSchedule.startTime = startTime;
    existingSchedule.endTime = endTime;
    existingSchedule.isActive = true;
    await existingSchedule.save();

    logger.info(`Schedule reactivated for doctor ${doctorId} on ${dayOfWeek}`);

    return res.status(200).json({
      success: true,
      data: existingSchedule,
      message: 'Schedule activated successfully',
    });
  }

  // Create new schedule
  const schedule = await DoctorSchedule.create({
    doctor: doctorId,
    dayOfWeek,
    startTime,
    endTime,
  });

  logger.info(`New schedule created for doctor ${doctorId} on ${dayOfWeek}`);

  res.status(201).json({
    success: true,
    data: schedule,
    message: 'Schedule added successfully',
  });
});

// @desc    Update schedule slot
// @route   PATCH /api/doctor/schedule/:id
// @access  Private (Doctor only)
const updateScheduleSlot = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { startTime, endTime } = req.body;
  const doctorId = req.user._id;

  const schedule = await DoctorSchedule.findById(id);
  if (!schedule) {
    throw new NotFoundError('Schedule not found');
  }

  // Verify ownership
  if (schedule.doctor.toString() !== doctorId.toString()) {
    throw new ValidationError('Not authorized to update this schedule');
  }

  // Validate time format if provided
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  if (startTime && !timeRegex.test(startTime)) {
    throw new ValidationError('Start time must be in HH:mm format');
  }
  if (endTime && !timeRegex.test(endTime)) {
    throw new ValidationError('End time must be in HH:mm format');
  }

  // Use existing times if not provided
  const newStartTime = startTime || schedule.startTime;
  const newEndTime = endTime || schedule.endTime;

  // Validate end time is after start time
  if (newStartTime >= newEndTime) {
    throw new ValidationError('End time must be after start time');
  }

  schedule.startTime = newStartTime;
  schedule.endTime = newEndTime;
  await schedule.save();

  logger.info(`Schedule updated for doctor ${doctorId}`);

  res.json({
    success: true,
    data: schedule,
    message: 'Schedule updated successfully',
  });
});

// @desc    Delete schedule slot (soft delete)
// @route   DELETE /api/doctor/schedule/:id
// @access  Private (Doctor only)
const deleteScheduleSlot = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const doctorId = req.user._id;

  const schedule = await DoctorSchedule.findById(id);
  if (!schedule) {
    throw new NotFoundError('Schedule not found');
  }

  // Verify ownership
  if (schedule.doctor.toString() !== doctorId.toString()) {
    throw new ValidationError('Not authorized to delete this schedule');
  }

  // Soft delete
  schedule.isActive = false;
  await schedule.save();

  logger.info(`Schedule deleted for doctor ${doctorId}`);

  res.json({
    success: true,
    message: 'Schedule deleted successfully',
  });
});

module.exports = {
  getDoctorSchedule,
  addScheduleSlot,
  updateScheduleSlot,
  deleteScheduleSlot,
};
