const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();
const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const tripRoutes = require('./routes/tripRoutes');
const hotelRoutes = require('./routes/hotelRoutes');
const recentActivityRoutes = require('./routes/recentActivityRoutes');
const historyRoutes = require('./routes/historyRoutes');
const whatsappRoutes = require('./routes/whatsappRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const ecotokenRoutes = require('./routes/ecotokenRoutes');
const adminRoutes = require('./routes/adminRoutes');
const searchRoutes = require('./routes/searchRoutes');
const { detectSpam } = require('./middleware/auth');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
// Universal CORS - allow requests from any origin
app.use(cors({ origin: '*' }));

// Body parser middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true })); // Required for Twilio webhook form data

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/activities', recentActivityRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/ecotokens', ecotokenRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/search', searchRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Yaatra Saathi Backend API',
    version: '1.0.0'
  });
});

// Debug endpoint to check DB and users
app.get('/api/debug/users', async (req, res) => {
  try {
    const User = require('./models/User');
    const users = await User.find({}, 'username email phone -password');
    res.json({
      success: true,
      totalUsers: users.length,
      users: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

// Chat AI Endpoint
const { handleChat } = require('./controllers/chatController');
app.post('/chat', detectSpam, handleChat);

// Feedback Endpoint
app.post('/feedback', (req, res) => {
  try {
    const { message_id, feedback, session_id, user_id } = req.body;

    if (!message_id || !feedback) {
      return res.status(400).json({
        success: false,
        message: 'message_id and feedback are required'
      });
    }

    console.log(`Feedback recorded: Message ${message_id}, Feedback: ${feedback}, User: ${user_id}`);

    res.status(200).json({
      success: true,
      message: 'Feedback recorded successfully'
    });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Error recording feedback',
      error: error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.stack : {}
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;

