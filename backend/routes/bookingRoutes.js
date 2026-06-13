const express = require('express');
const router = express.Router();
const {
  createBooking,
  updateBookingStatus
} = require('../controllers/bookingController');

// Create booking
router.post('/', createBooking);

// Update booking status
router.put('/:bookingId/status', updateBookingStatus);

module.exports = router;

