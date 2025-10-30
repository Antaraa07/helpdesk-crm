const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getTicketAnalytics,
  getAgentPerformance
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

// All dashboard routes require authentication
router.use(protect);

// Get dashboard statistics
router.get('/stats', getDashboardStats);

// Get ticket analytics
router.get('/analytics', getTicketAnalytics);

// Get agent performance (Admin only)
router.get('/agent-performance', authorize('admin'), getAgentPerformance);

module.exports = router;