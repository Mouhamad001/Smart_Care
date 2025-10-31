const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { logger } = require('../utils/logger');

let User;
let Doctor;
let DoctorSchedule;

// Lazy load models to avoid circular dependencies
const getModels = async () => {
  if (!User) {
    try {
      User = require('../models/User');
      Doctor = require('../models/Doctor');
      DoctorSchedule = require('../models/DoctorSchedule');
      logger.info('Models loaded successfully');
    } catch (error) {
      logger.error('Error loading models:', error);
      throw error;
    }
  }
  return { User, Doctor, DoctorSchedule };
};

// @route   GET /api/doctors
// @desc    Get all doctors with optional filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { User } = await getModels();
    const { specialization, search, page = 1, limit = 10 } = req.query;

    // Build filter object for doctors
    const filter = { role: 'doctor' };

    if (specialization) {
      filter.specialization = new RegExp(specialization, 'i');
    }

    if (search) {
      filter.$or = [
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { specialization: new RegExp(search, 'i') },
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Fetch doctors from User collection
    const doctors = await User.find(filter)
      .select(
        'firstName lastName specialization yearsOfExperience consultationFee bio rating reviewCount email'
      )
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    // Get total count for pagination
    const total = await User.countDocuments(filter);

    logger.info(`Fetched ${doctors.length} doctors`);

    res.status(200).json({
      success: true,
      data: doctors,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    logger.error('Error fetching doctors:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to fetch doctors',
      },
    });
  }
});

// @route   GET /api/doctors/:id
// @desc    Get a specific doctor by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { User } = await getModels();
    const doctor = await User.findById(req.params.id).select(
      'firstName lastName specialization yearsOfExperience consultationFee bio qualifications rating reviewCount availableHours email phone'
    );

    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Doctor not found',
        },
      });
    }

    logger.info(`Fetched doctor profile: ${doctor._id}`);

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    logger.error('Error fetching doctor:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to fetch doctor',
      },
    });
  }
});

// @route   GET /api/doctors/:id/schedule
// @desc    Get a doctor's weekly schedule
// @access  Public
router.get('/:id/schedule', async (req, res) => {
  try {
    const { DoctorSchedule } = await getModels();
    const doctorId = req.params.id;

    // Fetch all schedule slots for this doctor
    const scheduleSlots = await DoctorSchedule.find({
      doctor: doctorId,
      isActive: true
    });

    if (!scheduleSlots || scheduleSlots.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        message: 'No schedule found for this doctor'
      });
    }

    logger.info(`Fetched schedule for doctor: ${doctorId}`);

    res.status(200).json({
      success: true,
      data: scheduleSlots,
    });
  } catch (error) {
    logger.error('Error fetching doctor schedule:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to fetch doctor schedule',
      },
    });
  }
});

// @route   GET /api/doctors/:id/available-slots
// @desc    Get available time slots for a doctor on a specific date
// @access  Public
router.get('/:id/available-slots', async (req, res) => {
  try {
    const { DoctorSchedule } = await getModels();
    const doctorId = req.params.id;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Date parameter is required'
        }
      });
    }

    // Parse the date and get day of week
    const appointmentDate = new Date(date);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = days[appointmentDate.getDay()];

    // Get doctor's schedule for this day
    const schedule = await DoctorSchedule.findOne({
      doctor: doctorId,
      dayOfWeek: dayOfWeek,
      isActive: true
    });

    if (!schedule) {
      return res.status(200).json({
        success: true,
        data: [],
        message: 'Doctor is not available on this day'
      });
    }

    // Generate time slots (every 30 minutes)
    const slots = [];
    const [startHour, startMin] = schedule.startTime.split(':').map(Number);
    const [endHour, endMin] = schedule.endTime.split(':').map(Number);

    let currentHour = startHour;
    let currentMin = startMin;
    const endTotalMin = endHour * 60 + endMin;

    while (currentHour * 60 + currentMin < endTotalMin) {
      const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
      slots.push(timeStr);
      currentMin += 30;
      if (currentMin >= 60) {
        currentMin = 0;
        currentHour += 1;
      }
    }

    logger.info(`Generated ${slots.length} slots for doctor ${doctorId} on ${date}`);

    res.status(200).json({
      success: true,
      data: slots,
    });
  } catch (error) {
    logger.error('Error fetching available slots:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to fetch available slots',
      },
    });
  }
});

module.exports = router;
