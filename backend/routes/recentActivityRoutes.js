const express = require('express');
const router = express.Router();
const {
  createRecentActivity,
  getUserRecentActivities,
  getRecentActivityById,
} = require('../controllers/recentActivityController');

// POST /api/activities
router.post('/', createRecentActivity);

// GET /api/activities/user/:userId
router.get('/user/:userId', getUserRecentActivities);

// GET /api/activities/:id
router.get('/:id', getRecentActivityById);

module.exports = router;


