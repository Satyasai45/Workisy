const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// @desc    Get all jobs with filters
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      jobType, 
      experienceLevel, 
      workMode, 
      location,
      salary,
      company,
      sortBy = 'postedDate',
      sortOrder = 'desc'
    } = req.query;

    // Build where clause
    const where = {
      isActive: true,
      ...(jobType && { jobType }),
      ...(experienceLevel && { experienceLevel }),
      ...(workMode && { workMode }),
      ...(location && { location: { contains: location, mode: 'insensitive' } }),
      ...(company && { company: { contains: company, mode: 'insensitive' } }),
      ...(salary && { salary: { contains: salary, mode: 'insensitive' } })
    };

    // Build orderBy clause
    const orderBy = {};
    if (sortBy === 'salary') {
      orderBy.salary = sortOrder;
    } else if (sortBy === 'title') {
      orderBy.title = sortOrder;
    } else if (sortBy === 'company') {
      orderBy.company = sortOrder;
    } else {
      orderBy.postedDate = sortOrder;
    }

    const jobs = await prisma.job.findMany({
      where,
      skip: (page - 1) * limit,
      take: parseInt(limit),
      orderBy,
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      }
    });

    const total = await prisma.job.count({ where });

    res.status(200).json({
      success: true,
      data: jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch jobs',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      }
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.status(200).json({
      success: true,
      data: job
    });

  } catch (error) {
    console.error('Get job by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Search jobs
// @route   GET /api/jobs/search
// @access  Public
const searchJobs = async (req, res) => {
  try {
    const { 
      q, 
      page = 1, 
      limit = 10,
      jobType,
      experienceLevel,
      workMode,
      location,
      salary
    } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const where = {
      isActive: true,
      ...(jobType && { jobType }),
      ...(experienceLevel && { experienceLevel }),
      ...(workMode && { workMode }),
      ...(location && { location: { contains: location, mode: 'insensitive' } }),
      ...(salary && { salary: { contains: salary, mode: 'insensitive' } }),
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { company: { contains: q, mode: 'insensitive' } },
        { location: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { requirements: { contains: q, mode: 'insensitive' } }
      ]
    };

    const jobs = await prisma.job.findMany({
      where,
      skip: (page - 1) * limit,
      take: parseInt(limit),
      orderBy: { postedDate: 'desc' },
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      }
    });

    const total = await prisma.job.count({ where });

    res.status(200).json({
      success: true,
      data: jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Search jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search jobs',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Create new job
// @route   POST /api/jobs
// @access  Private (Admin only)
const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      description,
      requirements,
      salary,
      jobType,
      experienceLevel,
      workMode
    } = req.body;

    // Validation
    if (!title || !company || !location || !description || !requirements) {
      return res.status(400).json({
        success: false,
        message: 'Title, company, location, description, and requirements are required'
      });
    }

    const jobData = {
      title,
      company,
      location,
      description,
      requirements,
      salary: salary || null,
      jobType: jobType || 'Full-time',
      experienceLevel: experienceLevel || 'Mid',
      workMode: workMode || 'On-site'
    };

    const job = await prisma.job.create({
      data: jobData
    });

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: job
    });

  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private (Admin only)
const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const jobData = req.body;

    // Check if job exists
    const existingJob = await prisma.job.findUnique({
      where: { id }
    });

    if (!existingJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const job = await prisma.job.update({
      where: { id },
      data: jobData
    });

    res.status(200).json({
      success: true,
      message: 'Job updated successfully',
      data: job
    });

  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private (Admin only)
const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if job exists
    const existingJob = await prisma.job.findUnique({
      where: { id }
    });

    if (!existingJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    await prisma.job.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully'
    });

  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get job matches for a resume
// @route   GET /api/jobs/matches/:resumeId
// @access  Private
const getJobMatches = async (req, res) => {
  try {
    const { resumeId } = req.params;

    const matches = await prisma.jobMatch.findMany({
      where: { resumeId },
      include: {
        job: {
          include: {
            _count: {
              select: {
                applications: true
              }
            }
          }
        }
      },
      orderBy: { matchScore: 'desc' }
    });

    res.status(200).json({
      success: true,
      data: matches
    });

  } catch (error) {
    console.error('Get job matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job matches',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get job statistics
// @route   GET /api/jobs/stats
// @access  Public
const getJobStats = async (req, res) => {
  try {
    const totalJobs = await prisma.job.count({
      where: { isActive: true }
    });

    const jobsByType = await prisma.job.groupBy({
      by: ['jobType'],
      where: { isActive: true },
      _count: { jobType: true }
    });

    const jobsByExperience = await prisma.job.groupBy({
      by: ['experienceLevel'],
      where: { isActive: true },
      _count: { experienceLevel: true }
    });

    const jobsByWorkMode = await prisma.job.groupBy({
      by: ['workMode'],
      where: { isActive: true },
      _count: { workMode: true }
    });

    res.status(200).json({
      success: true,
      data: {
        totalJobs,
        jobsByType,
        jobsByExperience,
        jobsByWorkMode
      }
    });

  } catch (error) {
    console.error('Get job stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get featured jobs
// @route   GET /api/jobs/featured
// @access  Public
const getFeaturedJobs = async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const jobs = await prisma.job.findMany({
      where: { isActive: true },
      take: parseInt(limit),
      orderBy: { postedDate: 'desc' },
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      data: jobs
    });

  } catch (error) {
    console.error('Get featured jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured jobs',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    AI-powered job search using Groq
// @route   POST /api/jobs/ai-search
// @access  Public
const aiSearchJobs = async (req, res) => {
  try {
    const { 
      query, 
      filters = {},
      useAI = true,
      page = 1,
      limit = 12
    } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    // Calculate pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 12;
    const skip = (pageNum - 1) * limitNum;

    let results = [];
    let totalResults = 0;

    if (useAI) {
      // Use AI to generate job results
      console.log('🤖 Using AI-powered search for:', query);
      const groqService = require('../services/groqService');
      const allResults = await groqService.generateJobSearchResults(query, filters);
      
      // Add some metadata to AI results
      const processedResults = allResults.map((job, index) => ({
        ...job,
        id: job.id || `ai-job-${Date.now()}-${index}`,
        isAIGenerated: true,
        source: 'groq-ai',
        postedDate: job.postedDate || new Date().toISOString().split('T')[0],
        logo: job.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(job.company)}&background=random&color=fff&size=100`
      }));

      totalResults = processedResults.length;
      
      // Apply pagination to AI results
      results = processedResults.slice(skip, skip + limitNum);
    } else {
      // Fallback to regular database search
      const where = {
        isActive: true,
        ...(filters.jobType && { jobType: filters.jobType }),
        ...(filters.experienceLevel && { experienceLevel: filters.experienceLevel }),
        ...(filters.workMode && { workMode: filters.workMode }),
        ...(filters.location && { location: { contains: filters.location, mode: 'insensitive' } }),
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { company: { contains: query, mode: 'insensitive' } },
          { location: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { requirements: { contains: query, mode: 'insensitive' } }
        ]
      };

      // Get total count
      totalResults = await prisma.job.count({ where });

      // Get paginated results
      const dbResults = await prisma.job.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { postedDate: 'desc' },
        include: {
          _count: {
            select: {
              applications: true
            }
          }
        }
      });

      results = dbResults.map(job => ({
        ...job,
        isAIGenerated: false,
        source: 'database'
      }));
    }

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalResults / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    // Generate search suggestions
    let suggestions = [];
    try {
      const groqService = require('../services/groqService');
      suggestions = await groqService.generateSearchSuggestions(query);
    } catch (error) {
      console.warn('Failed to generate suggestions:', error);
    }

    res.status(200).json({
      success: true,
      data: results,
      meta: {
        query,
        filters,
        totalResults,
        isAIGenerated: useAI,
        suggestions,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalJobs: totalResults,
          jobsPerPage: limitNum,
          hasNextPage,
          hasPrevPage
        },
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('AI Search jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to perform AI job search',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get AI job recommendations based on user profile
// @route   POST /api/jobs/ai-recommendations
// @access  Private
const getAIJobRecommendations = async (req, res) => {
  try {
    const { userProfile, resumeData } = req.body;
    const userId = req.user?.id;

    if (!userProfile) {
      return res.status(400).json({
        success: false,
        message: 'User profile is required for recommendations'
      });
    }

    console.log('🤖 Generating AI recommendations for user:', userId);
    const groqService = require('../services/groqService');
    const recommendations = await groqService.generateJobRecommendations(userProfile, resumeData);

    // Add metadata to recommendations
    const enhancedRecommendations = recommendations.map((job, index) => ({
      ...job,
      id: job.id || `ai-rec-${Date.now()}-${index}`,
      isAIGenerated: true,
      source: 'groq-recommendations',
      postedDate: job.postedDate || new Date().toISOString().split('T')[0],
      logo: job.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(job.company)}&background=random&color=fff&size=100`
    }));

    res.status(200).json({
      success: true,
      data: enhancedRecommendations,
      meta: {
        userId,
        totalRecommendations: enhancedRecommendations.length,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('AI Recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI job recommendations',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Enhance existing job with AI insights
// @route   POST /api/jobs/:id/ai-enhance
// @access  Public
const enhanceJobWithAI = async (req, res) => {
  try {
    const { id } = req.params;

    // Get the job from database
    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      }
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    console.log('🤖 Enhancing job with AI:', id);
    const groqService = require('../services/groqService');
    const enhancedJob = await groqService.enhanceJobData(job);

    res.status(200).json({
      success: true,
      data: {
        ...enhancedJob,
        originalJob: job,
        isEnhanced: true,
        enhancedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('AI Enhancement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to enhance job with AI',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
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
};