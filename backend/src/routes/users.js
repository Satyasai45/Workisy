const express = require('express');
const router = express.Router();

// Import controllers
const {
  getUserProfile,
  updateUserProfile,
  getUserApplications,
  applyForJob,
  getSearchHistory,
  deleteSearchHistory
} = require('../controllers/userController');

// Import middleware
const auth = require('../middleware/auth');

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, getUserProfile);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, updateUserProfile);

// @route   GET /api/users/applications
// @desc    Get user's job applications
// @access  Private
router.get('/applications', auth, getUserApplications);

// @route   POST /api/users/apply/:jobId
// @desc    Apply for a job
// @access  Private
router.post('/apply/:jobId', auth, applyForJob);

// @route   GET /api/users/search-history
// @desc    Get user's search history
// @access  Private
router.get('/search-history', auth, getSearchHistory);

// @route   DELETE /api/users/search-history/:id
// @desc    Delete search history entry
// @access  Private
router.delete('/search-history/:id', auth, deleteSearchHistory);

module.exports = router;
