const express = require('express');
const router = express.Router();

// Import controllers
const {
  getJobs,
  getJobById,
  searchJobs,
  createJob,
  updateJob,
  deleteJob,
  getJobMatches,
  getJobStats,
  getFeaturedJobs,
  aiSearchJobs,
  getAIJobRecommendations,
  enhanceJobWithAI
} = require('../controllers/jobController');

// Import middleware
const auth = require('../middleware/auth');

// @route   GET /api/jobs
// @desc    Get all jobs with filters
// @access  Public
router.get('/', getJobs);

// @route   GET /api/jobs/search
// @desc    Search jobs
// @access  Public
router.get('/search', searchJobs);

// @route   GET /api/jobs/stats
// @desc    Get job statistics
// @access  Public
router.get('/stats', getJobStats);

// @route   GET /api/jobs/featured
// @desc    Get featured jobs
// @access  Public
router.get('/featured', getFeaturedJobs);

// @route   POST /api/jobs/ai-search
// @desc    AI-powered job search using Groq
// @access  Public
router.post('/ai-search', aiSearchJobs);

// @route   POST /api/jobs/ai-recommendations
// @desc    Get AI job recommendations based on user profile
// @access  Private
router.post('/ai-recommendations', auth, getAIJobRecommendations);

// @route   GET /api/jobs/:id
// @desc    Get job by ID
// @access  Public
router.get('/:id', getJobById);

// @route   POST /api/jobs/:id/ai-enhance
// @desc    Enhance existing job with AI insights
// @access  Public
router.post('/:id/ai-enhance', enhanceJobWithAI);

// @route   GET /api/jobs/matches/:resumeId
// @desc    Get job matches for a resume
// @access  Private
router.get('/matches/:resumeId', auth, getJobMatches);



// @route   POST /api/jobs
// @desc    Create new job
// @access  Private (Admin only)
router.post('/', auth, createJob);

// @route   PUT /api/jobs/:id
// @desc    Update job
// @access  Private (Admin only)
router.put('/:id', auth, updateJob);

// @route   DELETE /api/jobs/:id
// @desc    Delete job
// @access  Private (Admin only)
router.delete('/:id', auth, deleteJob);

module.exports = router;
