const express = require('express');
const router = express.Router();

// Import controllers
const {
  sendOTP,
  verifyOTP,
  login,
  mobileLogin,
  register,
  googleAuth,
  forgotPassword,
  resetPassword
} = require('../controllers/authController');

// Import middleware
const auth = require('../middleware/auth');

// @route   POST /api/auth/send-otp
// @desc    Send OTP to user's email/phone
// @access  Public
router.post('/send-otp', sendOTP);

// @route   POST /api/auth/verify-otp
// @desc    Verify OTP and register/login user
// @access  Public
router.post('/verify-otp', verifyOTP);

// @route   POST /api/auth/login
// @desc    Login user with email and password
// @access  Public
router.post('/login', login);

// @route   POST /api/auth/mobile-login
// @desc    Login user with mobile number and OTP
// @access  Public
router.post('/mobile-login', mobileLogin);

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', register);

// @route   POST /api/auth/google
// @desc    Google OAuth authentication
// @access  Public
router.post('/google', googleAuth);

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', forgotPassword);

// @route   POST /api/auth/reset-password
// @desc    Reset user password
// @access  Public
router.post('/reset-password', resetPassword);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

module.exports = router;
