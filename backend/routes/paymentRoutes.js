const express = require('express');
const router = express.Router();
const {
  createPayment,
  updatePaymentStatus
} = require('../controllers/paymentController');

// Create payment
router.post('/', createPayment);

// Update payment status
router.put('/:paymentId/status', updatePaymentStatus);

module.exports = router;

