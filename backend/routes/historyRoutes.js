const express = require('express');
const router = express.Router();
const {
  getUserHistory,
  getWhatsAppHistory,
  getChatHistory,
  getBookingHistory,
  getPaymentHistory
} = require('../controllers/historyController');

// Get complete user history
router.get('/user/:userId', getUserHistory);

// Get WhatsApp message history
router.get('/whatsapp/:userId', getWhatsAppHistory);

// Get AI chat history
router.get('/chat/:userId', getChatHistory);

// Get booking history
router.get('/bookings/:userId', getBookingHistory);

// Get payment history
router.get('/payments/:userId', getPaymentHistory);

module.exports = router;

