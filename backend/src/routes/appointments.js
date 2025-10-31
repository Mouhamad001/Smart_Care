const express = require('express');
const {
  bookAppointment,
  getAppointments,
  getAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getDoctorAvailability,
  getUpcomingAppointments,
  bookAppointmentValidation,
  updateAppointmentValidation
} = require('../controllers/appointmentController');
const { authenticate, requirePatient, requireDoctor, requirePatientOrDoctor } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Patient routes
router.post('/', requirePatient, bookAppointmentValidation, bookAppointment);
router.get('/upcoming', getUpcomingAppointments);

// Doctor routes
router.get('/availability/:doctorId', getDoctorAvailability);

// Shared routes (patient and doctor)
router.get('/', getAppointments);
router.get('/:id', getAppointment);
router.put('/:id', requirePatientOrDoctor, updateAppointmentValidation, updateAppointmentStatus);
router.delete('/:id', requirePatientOrDoctor, cancelAppointment);

module.exports = router;