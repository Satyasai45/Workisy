const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const { sendOTPEmail, sendWelcomeEmail } = require('../services/emailService');

const prisma = new PrismaClient();

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// @desc    Send OTP to user's email/phone
// @route   POST /api/auth/send-otp
// @access  Public
const sendOTP = async (req, res) => {
  try {
    const { email, mobile } = req.body;

    if (!email && !mobile) {
      return res.status(400).json({
        success: false,
        message: 'Email or mobile number is required'
      });
    }

    // Generate 6-digit OTP
    const otpCode = crypto.randomInt(100000, 999999).toString();

    // Set expiration time (5 minutes from now)
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Save OTP to database
    await prisma.oTP.create({
      data: {
        email: email || `${mobile}@mobile.workisy.com`,
        phone: mobile,
        otpCode,
        expiresAt
      }
    });

    // Send OTP via email if email is provided
    if (email) {
      const emailResult = await sendOTPEmail(email, otpCode);
      if (!emailResult.success) {
        console.error('Failed to send email:', emailResult.error);
        // Still return success but log the error
      }
    }

    // Log OTP for development (remove in production)
    console.log(`OTP for ${email || mobile}: ${otpCode}`);

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      otp: process.env.NODE_ENV === 'development' ? otpCode : undefined // Only return OTP in development
    });

  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP',
      error: error.message
    });
  }
};

// @desc    Verify OTP and register/login user
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res) => {
  try {
    const { email, mobile, otp, name, resumePath } = req.body;

    if (!otp) {
      return res.status(400).json({
        success: false,
        message: 'OTP is required'
      });
    }

    const userEmail = email || `${mobile}@mobile.workisy.com`;

    // Find valid OTP
    const otpRecord = await prisma.oTP.findFirst({
      where: {
        OR: [
          { email: userEmail },
          { phone: mobile }
        ],
        otpCode: otp,
        isUsed: false,
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Mark OTP as used
    await prisma.oTP.update({
      where: { id: otpRecord.id },
      data: { isUsed: true }
    });

    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { email: userEmail }
    });

    // Create user if doesn't exist
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: userEmail,
          name: name || null,
          phone: mobile || null,
          password: null, // No password required for OTP-only system
          isVerified: true
        }
      });
    } else {
      // Update user verification status
      user = await prisma.user.update({
        where: { id: user.id },
        data: { isVerified: true }
      });
    }

    // Generate token
    const token = generateToken(user.id);

    // Send welcome email for new users
    if (name && userEmail) {
      try {
        await sendWelcomeEmail(userEmail, name);
      } catch (error) {
        console.error('Failed to send welcome email:', error);
        // Don't fail the registration if email fails
      }
    }

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        profileImg: user.profileImg,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP'
    });
  }
};

// @desc    Login user with email and password
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password, mobile } = req.body;

    if ((!email && !mobile) || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/mobile and password are required'
      });
    }

    // Find user by email or mobile
    let user;
    if (email) {
      user = await prisma.user.findUnique({
        where: { email }
      });
    } else if (mobile) {
      user = await prisma.user.findFirst({
        where: { phone: mobile }
      });
    }

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        profileImg: user.profileImg,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        isVerified: false
      }
    });

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        profileImg: user.profileImg,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
};

// @desc    Login with email/mobile and OTP
// @route   POST /api/auth/mobile-login
// @access  Public
const mobileLogin = async (req, res) => {
  try {
    const { email, mobile, otp } = req.body;

    if ((!email && !mobile) || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email/mobile and OTP are required'
      });
    }

    const userEmail = email || `${mobile}@mobile.workisy.com`;

    // Find valid OTP
    const otpRecord = await prisma.oTP.findFirst({
      where: {
        OR: [
          { email: userEmail },
          { phone: mobile }
        ],
        otpCode: otp,
        isUsed: false,
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Mark OTP as used
    await prisma.oTP.update({
      where: { id: otpRecord.id },
      data: { isUsed: true }
    });

    // Find user by email or mobile
    let user;
    if (email) {
      user = await prisma.user.findUnique({
        where: { email: email }
      });
    } else {
      user = await prisma.user.findFirst({
        where: { phone: mobile }
      });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found. Please register first.'
      });
    }

    // Generate token
    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      message: 'OTP login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        profileImg: user.profileImg,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error('OTP login error:', error);
    res.status(500).json({
      success: false,
      message: 'OTP login failed'
    });
  }
};

// @desc    Google OAuth authentication
// @route   POST /api/auth/google
// @access  Public
const googleAuth = async (req, res) => {
  try {
    // TODO: Implement Google OAuth
    res.status(501).json({
      success: false,
      message: 'Google OAuth not implemented yet'
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({
      success: false,
      message: 'Google authentication failed'
    });
  }
};

// @desc    Send password reset email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    // TODO: Implement forgot password
    res.status(501).json({
      success: false,
      message: 'Forgot password not implemented yet'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send reset email'
    });
  }
};

// @desc    Reset user password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    // TODO: Implement reset password
    res.status(501).json({
      success: false,
      message: 'Reset password not implemented yet'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password'
    });
  }
};

module.exports = {
  sendOTP,
  verifyOTP,
  login,
  mobileLogin,
  register,
  googleAuth,
  forgotPassword,
  resetPassword
};
