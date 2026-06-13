const User = require('../models/User');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const ChatLog = require('../models/ChatLog');
const WhatsAppMessage = require('../models/WhatsAppMessage');
const { EcoTokenSubmission, UserEcoToken } = require('../models/EcoToken');
const bcrypt = require('bcryptjs');

// Get admin dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const totalPayments = await Payment.countDocuments();
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const pendingEcoTokens = await EcoTokenSubmission.countDocuments({ status: 'pending' });
    const blockedUsers = await User.countDocuments({ isBlocked: true });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalBookings,
        totalPayments,
        totalRevenue: totalRevenue[0]?.total || 0,
        pendingEcoTokens,
        blockedUsers
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message
    });
  }
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', status = '' } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (search) {
      query.$or = [
        { 'name.first': { $regex: search, $options: 'i' } },
        { 'name.last': { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } }
      ];
    }
    if (status === 'blocked') {
      query.isBlocked = true;
    } else if (status === 'active') {
      query.isBlocked = { $ne: true };
    }

    const users = await User.find(query)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// Create admin user
const createAdmin = async (req, res) => {
  try {
    const { username, email, password, name } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are required'
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or username already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = new User({
      username,
      email,
      password: hashedPassword,
      name: name || { first: 'Admin', last: 'User' },
      role: 'admin',
      isAdmin: true
    });

    await admin.save();

    res.status(201).json({
      success: true,
      message: 'Admin user created successfully',
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('Error creating admin:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating admin user',
      error: error.message
    });
  }
};

// Block/Unblock user
const toggleUserBlock = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason, action } = req.body; // action: 'block' or 'unblock'

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (action === 'block') {
      user.isBlocked = true;
      user.blockedAt = new Date();
      user.blockReason = reason || 'Violation of terms of service';
    } else if (action === 'unblock') {
      user.isBlocked = false;
      user.blockedAt = null;
      user.blockReason = null;
    }

    await user.save();

    res.json({
      success: true,
      message: `User ${action === 'block' ? 'blocked' : 'unblocked'} successfully`,
      user: {
        id: user._id,
        email: user.email,
        isBlocked: user.isBlocked
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating user status',
      error: error.message
    });
  }
};

// Get flagged content (spam/inappropriate)
const getFlaggedContent = async (req, res) => {
  try {
    const flaggedChats = await ChatLog.find({
      'messages.text': { $regex: /spam|inappropriate|abuse/i }
    }).limit(50);

    const flaggedMessages = await WhatsAppMessage.find({
      $or: [
        { content: { $regex: /spam|inappropriate|abuse/i } },
        { status: 'flagged' }
      ]
    }).limit(50);

    res.json({
      success: true,
      flaggedChats,
      flaggedMessages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching flagged content',
      error: error.message
    });
  }
};

// Get all bookings
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status = '' } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('userId', 'name email')
      .populate('paymentId')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ bookedAt: -1 });

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: error.message
    });
  }
};

// Get all payments
const getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 20, status = '' } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (status) {
      query.status = status;
    }

    const payments = await Payment.find(query)
      .populate('userId', 'name email')
      .populate('bookingId')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ paymentDate: -1 });

    const total = await Payment.countDocuments(query);

    res.json({
      success: true,
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payments',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  createAdmin,
  toggleUserBlock,
  getFlaggedContent,
  getAllBookings,
  getAllPayments
};

