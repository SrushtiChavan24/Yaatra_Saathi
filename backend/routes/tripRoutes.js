const express = require('express');
const router = express.Router();
const { createTrip, getUserTrips } = require('../controllers/tripController');

// POST /api/trips
router.post('/', createTrip);

// GET /api/trips/user/:userId
router.get('/user/:userId', getUserTrips);

module.exports = router;

