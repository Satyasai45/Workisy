const express = require('express');
const router = express.Router();

// Import controllers
const {
  uploadResume,
  getResumeMatches,
  deleteResume
} = require('../controllers/uploadController');

// Import middleware
const auth = require('../middleware/auth');

// @route   POST /api/upload/resume
// @desc    Upload user resume
// @access  Public (for signup)
router.post('/resume', uploadResume);

// @route   GET /api/upload/resume/matches
// @desc    Get job matches for user's resume
// @access  Private
router.get('/resume/matches', auth, getResumeMatches);

// @route   DELETE /api/upload/resume/:id
// @desc    Delete user's resume
// @access  Private
router.delete('/resume/:id', auth, deleteResume);

module.exports = router;
