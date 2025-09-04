const { PrismaClient } = require('@prisma/client');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();

// Helper function to get related jobs based on resume content
const getRelatedJobs = async (fileName) => {
  try {
    // Extract keywords from filename (simplified approach)
    const keywords = extractKeywordsFromFileName(fileName);
    
    console.log('🔍 Searching for jobs with keywords:', keywords);
    
    // If no specific keywords found, return some featured jobs
    if (keywords.length === 0 || keywords.includes('developer')) {
      const featuredJobs = await prisma.job.findMany({
        where: { isActive: true },
        take: 8,
        orderBy: { postedDate: 'desc' }
      });
      console.log('📋 Returning featured jobs:', featuredJobs.length);
      return featuredJobs;
    }
    
    // Search for jobs that match these keywords
    const jobs = await prisma.job.findMany({
      where: {
        isActive: true,
        OR: [
          { title: { contains: keywords.join(' '), mode: 'insensitive' } },
          { description: { contains: keywords.join(' '), mode: 'insensitive' } },
          { requirements: { contains: keywords.join(' '), mode: 'insensitive' } }
        ]
      },
      take: 10, // Limit to 10 related jobs
      orderBy: { postedDate: 'desc' }
    });

    console.log('🎯 Found matching jobs:', jobs.length);
    return jobs;
  } catch (error) {
    console.error('Error getting related jobs:', error);
    // Return some default jobs if there's an error
    try {
      const defaultJobs = await prisma.job.findMany({
        where: { isActive: true },
        take: 5,
        orderBy: { postedDate: 'desc' }
      });
      return defaultJobs;
    } catch (fallbackError) {
      console.error('Fallback error:', fallbackError);
      return [];
    }
  }
};

// Helper function to extract keywords from filename
const extractKeywordsFromFileName = (fileName) => {
  // Remove file extension
  const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '');
  
  // Common tech keywords to look for
  const techKeywords = [
    'react', 'javascript', 'node', 'python', 'java', 'c++', 'c#', 'php',
    'frontend', 'backend', 'fullstack', 'full-stack', 'developer', 'engineer',
    'ui', 'ux', 'designer', 'devops', 'cloud', 'aws', 'azure', 'docker',
    'kubernetes', 'database', 'sql', 'mongodb', 'postgresql', 'mysql',
    'mobile', 'ios', 'android', 'flutter', 'react-native', 'swift', 'kotlin',
    'data', 'analyst', 'scientist', 'machine', 'learning', 'ai', 'ml',
    'product', 'manager', 'scrum', 'agile', 'qa', 'test', 'cyber', 'security'
  ];
  
  const keywords = [];
  const lowerName = nameWithoutExt.toLowerCase();
  
  // Check for tech keywords in filename
  techKeywords.forEach(keyword => {
    if (lowerName.includes(keyword)) {
      keywords.push(keyword);
    }
  });
  
  // If no tech keywords found, return some default ones
  if (keywords.length === 0) {
    keywords.push('developer', 'engineer', 'software');
  }
  
  return keywords;
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../public/uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `resume-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB default
  },
  fileFilter: (req, file, cb) => {
    console.log('📁 File upload attempt:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      fieldname: file.fieldname
    });
    
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const allowedMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(ext) || allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      console.log('❌ File type not allowed:', { ext, mimetype: file.mimetype });
      cb(new Error(`Only PDF, DOC, and DOCX files are allowed. Received: ${ext} (${file.mimetype})`), false);
    }
  }
});

// @desc    Upload user resume
// @route   POST /api/upload/resume
// @access  Private
const uploadResume = async (req, res) => {
  try {
    console.log('📤 Upload request received:', {
      headers: req.headers,
      body: req.body,
      files: req.files
    });

    upload.single('file')(req, res, async (err) => {
      if (err) {
        console.error('❌ Upload error:', err);
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }

      console.log('📁 File received:', req.file);

      if (!req.file) {
        console.log('❌ No file in request');
        return res.status(400).json({
          success: false,
          message: 'No file uploaded. Please select a file.'
        });
      }

      // For signup flow, we don't need to store in database yet
      // Just return the file path for the frontend to use
      console.log('✅ File uploaded successfully:', {
        fileName: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size
      });

      // Get related jobs based on file content (simplified matching)
      const relatedJobs = await getRelatedJobs(req.file.originalname);

      res.status(201).json({
        success: true,
        message: 'File uploaded successfully',
        data: {
          fileName: req.file.filename,
          filePath: req.file.path,
          fileSize: req.file.size,
          originalName: req.file.originalname,
          // Return related jobs
          jobs: relatedJobs,
          prompt: `Resume uploaded: ${req.file.originalname}. Found ${relatedJobs.length} related jobs.`,
          userId: null // Will be set when user is authenticated
        }
      });
    });

  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload resume'
    });
  }
};

// @desc    Get job matches for user's resume
// @route   GET /api/upload/resume/matches
// @access  Private
const getResumeMatches = async (req, res) => {
  try {
    const resume = await prisma.resume.findFirst({
      where: { userId: req.user.id },
      include: {
        jobMatches: {
          include: {
            job: true
          },
          orderBy: { matchScore: 'desc' }
        }
      }
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'No resume found'
      });
    }

    res.status(200).json({
      success: true,
      data: resume
    });

  } catch (error) {
    console.error('Get resume matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch resume matches'
    });
  }
};

// @desc    Delete user's resume
// @route   DELETE /api/upload/resume/:id
// @access  Private
const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;

    const resume = await prisma.resume.findFirst({
      where: { 
        id,
        userId: req.user.id 
      }
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, '../../public/uploads', resume.fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database (cascade will handle job matches)
    await prisma.resume.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully'
    });

  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete resume'
    });
  }
};

module.exports = {
  uploadResume,
  getResumeMatches,
  deleteResume
};
