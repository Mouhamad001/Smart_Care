const express = require('express');
const {
  getDoctorSchedule,
  addScheduleSlot,
  updateScheduleSlot,
  deleteScheduleSlot,
} = require('../controllers/doctorScheduleController');
const { authenticate, requireDoctor } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and doctor role
router.use(authenticate);
router.use(requireDoctor);

// Get doctor's schedule
router.get('/', getDoctorSchedule);

// Add new schedule slot
router.post('/', addScheduleSlot);

// Update schedule slot
router.patch('/:id', updateScheduleSlot);

// Delete schedule slot
router.delete('/:id', deleteScheduleSlot);

module.exports = router;
