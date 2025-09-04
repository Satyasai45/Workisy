const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        profileImg: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true
      }
    });

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile'
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const { name, phone, profileImg } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name && { name }),
        ...(phone && { phone }),
        ...(profileImg && { profileImg })
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        profileImg: true,
        isVerified: true
      }
    });

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user profile'
    });
  }
};

// @desc    Get user's job applications
// @route   GET /api/users/applications
// @access  Private
const getUserApplications = async (req, res) => {
  try {
    const applications = await prisma.jobApplication.findMany({
      where: { userId: req.user.id },
      include: {
        job: true
      },
      orderBy: { appliedAt: 'desc' }
    });

    res.status(200).json({
      success: true,
      data: applications
    });

  } catch (error) {
    console.error('Get user applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications'
    });
  }
};

// @desc    Apply for a job
// @route   POST /api/users/apply/:jobId
// @access  Private
const applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    // Check if job exists
    const job = await prisma.job.findUnique({
      where: { id: jobId }
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if already applied
    const existingApplication = await prisma.jobApplication.findUnique({
      where: {
        userId_jobId: {
          userId: req.user.id,
          jobId: jobId
        }
      }
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'Already applied for this job'
      });
    }

    // Create application
    const application = await prisma.jobApplication.create({
      data: {
        userId: req.user.id,
        jobId: jobId
      },
      include: {
        job: true
      }
    });

    res.status(201).json({
      success: true,
      data: application
    });

  } catch (error) {
    console.error('Apply for job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to apply for job'
    });
  }
};

// @desc    Get user's search history
// @route   GET /api/users/search-history
// @access  Private
const getSearchHistory = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const searchHistory = await prisma.searchHistory.findMany({
      where: { userId: req.user.id },
      orderBy: { searchedAt: 'desc' },
      take: parseInt(limit)
    });

    res.status(200).json({
      success: true,
      data: searchHistory
    });

  } catch (error) {
    console.error('Get search history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch search history'
    });
  }
};

// @desc    Delete search history entry
// @route   DELETE /api/users/search-history/:id
// @access  Private
const deleteSearchHistory = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.searchHistory.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Search history deleted successfully'
    });

  } catch (error) {
    console.error('Delete search history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete search history'
    });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  getUserApplications,
  applyForJob,
  getSearchHistory,
  deleteSearchHistory
};
