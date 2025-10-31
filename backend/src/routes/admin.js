const express = require('express');
const { authenticate } = require('../middleware/auth');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Question = require('../models/Question');

const router = express.Router();

// Middleware to verify admin role
const verifyAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' });
  }
  next();
};

// Apply authentication and admin check to all routes
router.use(authenticate, verifyAdmin);

/**
 * @route   GET /admin/stats
 * @desc    Get dashboard statistics
 * @access  Private (Admin only)
 */
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAppointments = await Appointment.countDocuments();
    const forumPosts = await Question.countDocuments();
    const systemHealth = 98; // Placeholder

    res.json({
      totalUsers: totalUsers || 0,
      totalAppointments: totalAppointments || 0,
      forumPosts: forumPosts || 0,
      systemHealth: systemHealth
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    // Return mock data on error
    res.json({
      totalUsers: 0,
      totalAppointments: 0,
      forumPosts: 0,
      systemHealth: 98
    });
  }

});

/**
 * @route   GET /admin/users
 * @desc    Get all users
 * @access  Private (Admin only)
 */
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}, '-password -emailVerificationCode -passwordResetToken');
    res.json(users);
  } catch (error) {
    console.error('Users fetch error:', error);
    res.json([]); // Return empty array on error
  }
});

/**
 * @route   GET /admin/users/:id
 * @desc    Get single user
 * @access  Private (Admin only)
 */
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id, '-password -emailVerificationCode -passwordResetToken');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
});

/**
 * @route   DELETE /admin/users/:id
 * @desc    Delete user
 * @access  Private (Admin only)
 */
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting the current admin
    if (req.user.id === req.params.id) {
      return res.status(400).json({ message: 'Cannot delete your own admin account' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

/**
 * @route   PUT /admin/users/:id
 * @desc    Update user status
 * @access  Private (Admin only)
 */
router.put('/users/:id', async (req, res) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
});

/**
 * @route   GET /admin/appointments
 * @desc    Get all appointments
 * @access  Private (Admin only)
 */
router.get('/appointments', async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patientId', 'firstName lastName')
      .populate('doctorId', 'firstName lastName')
      .exec();

    if (!appointments || appointments.length === 0) {
      return res.json([]);
    }

    const formattedAppointments = appointments.map(apt => ({
      _id: apt._id,
      patientName: apt.patientId ? `${apt.patientId.firstName} ${apt.patientId.lastName}` : 'Unknown',
      doctorName: apt.doctorId ? `${apt.doctorId.firstName} ${apt.doctorId.lastName}` : 'Unknown',
      date: apt.appointmentDate,
      status: apt.status
    }));

    res.json(formattedAppointments);
  } catch (error) {
    console.error('Appointments fetch error:', error);
    res.json([]); // Return empty array on error
  }
});

/**
 * @route   PUT /admin/appointments/:id
 * @desc    Update appointment status
 * @access  Private (Admin only)
 */
router.put('/appointments/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'approved', 'rejected', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Error updating appointment', error: error.message });
  }
});

/**
 * @route   GET /admin/forum
 * @desc    Get forum questions and answers
 * @access  Private (Admin only)
 */
router.get('/forum', async (req, res) => {
  try {
    const questions = await Question.find()
      .populate('author', 'firstName lastName')
      .exec();

    if (!questions || questions.length === 0) {
      return res.json([]);
    }

    const formattedContent = questions.map(q => ({
      _id: q._id,
      title: q.title,
      authorName: q.author ? `${q.author.firstName} ${q.author.lastName}` : 'Anonymous',
      createdAt: q.createdAt,
      type: 'question',
      answerCount: q.answers ? q.answers.length : 0
    }));

    res.json(formattedContent);
  } catch (error) {
    console.error('Forum fetch error:', error);
    res.status(200).json([]); // Return empty array instead of error
  }
});

/**
 * @route   DELETE /admin/forum/:id
 * @desc    Delete forum content
 * @access  Private (Admin only)
 */
router.delete('/forum/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Content not found' });
    }

    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting content', error: error.message });
  }
});

module.exports = router;
