const express = require('express');
const {
  getNotifications,
  markAsRead,
  markMultipleAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount
} = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Unread count route MUST come before :id routes
router.get('/unread-count', getUnreadCount);

// Standard routes
router.get('/', getNotifications);
router.put('/:id/read', markAsRead);
router.put('/mark-read', markMultipleAsRead);
router.put('/mark-all-read', markAllAsRead);
router.delete('/:id', deleteNotification);

module.exports = router;