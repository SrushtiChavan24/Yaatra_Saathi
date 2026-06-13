const express = require('express');
const router = express.Router();
const { register, login, loginOTP } = require('../controllers/authController');

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/login
router.post('/login', login);

// POST /api/auth/login-otp
router.post('/login-otp', loginOTP);

module.exports = router;

