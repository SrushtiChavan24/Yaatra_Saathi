const WhatsAppMessage = require('../models/WhatsAppMessage');
const ChatLog = require('../models/ChatLog');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

// Get user's complete history
const getUserHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { type, limit = 50, page = 1 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let history = {
      whatsapp: [],
      chat: [],
      bookings: [],
      payments: []
    };

    if (!type || type === 'whatsapp') {
      const whatsappMessages = await WhatsAppMessage.find({ userId })
        .sort({ timestamp: -1 })
        .limit(parseInt(limit))
        .skip(skip)
        .lean();
      history.whatsapp = whatsappMessages;
    }

    if (!type || type === 'chat') {
      const chatLogs = await ChatLog.find({ userId })
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(skip)
        .lean();
      history.chat = chatLogs;
    }

    if (!type || type === 'bookings') {
      const bookings = await Booking.find({ userId })
        .sort({ bookingDate: -1 })
        .limit(parseInt(limit))
        .skip(skip)
        .lean();
      history.bookings = bookings;
    }

    if (!type || type === 'payments') {
      const payments = await Payment.find({ userId })
        .sort({ paymentDate: -1 })
        .limit(parseInt(limit))
        .skip(skip)
        .lean();
      history.payments = payments;
    }

    res.json({
      success: true,
      history,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching history',
      error: error.message
    });
  }
};

// Get WhatsApp message history
const getWhatsAppHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { phoneNumber, limit = 100, page = 1 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = { userId };
    if (phoneNumber) query.phoneNumber = phoneNumber;

    const messages = await WhatsAppMessage.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    const total = await WhatsAppMessage.countDocuments(query);

    res.json({
      success: true,
      messages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get WhatsApp history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching WhatsApp history',
      error: error.message
    });
  }
};

// Get AI chat history
const getChatHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { sessionId, limit = 100, page = 1 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = { userId };
    if (sessionId) query.sessionId = sessionId;

    const chats = await ChatLog.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    const total = await ChatLog.countDocuments(query);

    res.json({
      success: true,
      chats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching chat history',
      error: error.message
    });
  }
};

// Get booking history
const getBookingHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, limit = 50, page = 1 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = { userId };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .sort({ bookingDate: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get booking history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking history',
      error: error.message
    });
  }
};

// Get payment history
const getPaymentHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, limit = 50, page = 1 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = { userId };
    if (status) query.status = status;

    const payments = await Payment.find(query)
      .sort({ paymentDate: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    const total = await Payment.countDocuments(query);

    res.json({
      success: true,
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment history',
      error: error.message
    });
  }
};

module.exports = {
  getUserHistory,
  getWhatsAppHistory,
  getChatHistory,
  getBookingHistory,
  getPaymentHistory
};

