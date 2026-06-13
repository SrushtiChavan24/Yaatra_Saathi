const User = require('../models/User');
const { sendLoginAlertEmail } = require('../services/emailService');

// Register a new user
const register = async (req, res) => {
  try {
    const {
      username,
      email,
      phone,
      password,
      name,
      address,
      preferences,
      dob,
      gender
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }, { phone }]
    });
    // console.log(existingUser);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email, username, or phone number'
      });
    }

    // Create new user
    const newUser = new User({
      username,
      email,
      phone,
      password, // In production, hash this with bcrypt
      name: name || {},
      address: address || {},
      preferences: preferences || {},
      dob: dob ? new Date(dob) : undefined,
      gender,
      auth: {
        provider: 'local',
        createdAt: new Date()
      },
      ecoTokens: {
        balance: 0,
        historyCount: 0
      }
    });

    await newUser.save();

    // Return user without password
    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message
    });
  }
};

// Login with username/email and password
const login = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    console.log('Login attempt:', { username, email, passwordLength: password?.length });
    
    // Debug: Check total users in database
    const totalUsers = await User.countDocuments();
    console.log('Total users in database:', totalUsers);

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required'
      });
    }

    // Build query - username is case-sensitive, email is case-insensitive
    // Try to find by username first, then by email if username not found
    let user = null;
    const trimmedUsername = username ? username.trim() : null;
    const trimmedEmail = email ? email.trim().toLowerCase() : null;

    if (trimmedUsername) {
      // Try exact username match first
      console.log('Searching for username:', trimmedUsername);
      user = await User.findOne({ username: trimmedUsername });
      console.log('User lookup result:', user ? 'Found' : 'Not found');
      if (user) {
        console.log('User found - ID:', user._id, 'Username:', user.username);
      } else {
        // Debug: List all users
        const allUsers = await User.find({}, 'username email');
        console.log('All users in DB:', allUsers);
      }
    }

    // If not found by username and email provided, try email
    if (!user && trimmedEmail) {
      user = await User.findOne({ email: trimmedEmail });
      console.log('User lookup by email:', trimmedEmail, user ? 'Found' : 'Not found');
    }

    // If still not found and both provided, try $or query
    if (!user && trimmedUsername && trimmedEmail) {
      user = await User.findOne({
        $or: [
          { username: trimmedUsername },
          { email: trimmedEmail }
        ]
      });
      console.log('User lookup by $or query:', user ? 'Found' : 'Not found');
    }

    if (!user) {
      console.log(user);
      return res.status(401).json({
        success: false,
        message: user
      });
    }

    console.log('User found:', {
      username: user.username,
      email: user.email,
      storedPasswordLength: user.password?.length,
      providedPasswordLength: password.length
    });

    // Simple password matching (in production, use bcrypt.compare)
    // Trim both passwords to handle whitespace issues
    const storedPassword = (user.password || '').trim();
    const providedPassword = password.trim();

    if (storedPassword !== providedPassword) {
      console.log('Password mismatch:', {
        stored: storedPassword.substring(0, 3) + '...',
        provided: providedPassword.substring(0, 3) + '...'
      });
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('Password match successful');

    // Update last login
    if (!user.auth) {
      user.auth = {};
    }
    user.auth.lastLogin = new Date();
    await user.save();

    // Send login alert email (non-blocking)
    try {
      await sendLoginAlertEmail(user);
    } catch (emailError) {
      console.error('Email sending error (non-blocking):', emailError);
      // Don't fail login if email fails
    }

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: userResponse
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during login',
      error: error.message
    });
  }
};

// Login with OTP (mock endpoint)
const loginOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    // Find user by phone
    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found with this phone number'
      });
    }

    // Mock OTP verification (in production, verify OTP with service)
    if (otp && otp !== '123456') {
      return res.status(401).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    // Update last login
    user.auth.lastLogin = new Date();
    await user.save();

    // Send login alert email (non-blocking)
    try {
      await sendLoginAlertEmail(user);
    } catch (emailError) {
      console.error('Email sending error (non-blocking):', emailError);
      // Don't fail login if email fails
    }

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      success: true,
      message: 'OTP login successful',
      user: userResponse
    });
  } catch (error) {
    console.error('OTP login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during OTP login',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  loginOTP
};

