const User = require('../models/User');

// Simple authentication middleware
const authenticate = async (req, res, next) => {
  try {
    // In a real app, you'd verify JWT token here
    // For now, we'll check if userId is provided in headers or body
    const userId = req.headers['user-id'] || req.body.userId || req.query.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    req.user = user;
    req.userId = userId;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Authentication failed',
      error: error.message
    });
  }
};

// Admin check middleware
const isAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user is admin
    // You can add an isAdmin field to User model or check role
    if (req.user.role !== 'admin' && req.user.email !== 'admin@yaatrasaathi.com') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      message: 'Admin check failed',
      error: error.message
    });
  }
};

// Spam detection middleware
const detectSpam = (req, res, next) => {
  try {
    const message = req.body.message || req.body.content || '';
    const messageLower = message.toLowerCase();

    // Simple spam detection patterns
    const spamPatterns = [
      /(?:click here|buy now|limited time|act now|urgent|free money|guaranteed|no risk)/gi,
      /(?:http|https|www\.)/gi,
      /(?:\.com|\.net|\.org)/gi,
      /(?:spam|scam|fraud)/gi
    ];

    const spamScore = spamPatterns.reduce((score, pattern) => {
      const matches = message.match(pattern);
      return score + (matches ? matches.length : 0);
    }, 0);

    if (spamScore > 3) {
      return res.status(400).json({
        success: false,
        message: 'Message flagged as spam'
      });
    }

    // Rate limiting check (simple in-memory, use Redis in production)
    const clientIp = req.ip || req.connection.remoteAddress;
    const rateLimitKey = `rate_limit_${clientIp}`;
    
    // You can implement Redis-based rate limiting here
    // For now, we'll just pass through

    next();
  } catch (error) {
    next(); // Continue even if spam detection fails
  }
};

module.exports = {
  authenticate,
  isAdmin,
  detectSpam
};

