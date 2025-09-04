const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import routes
const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');
const userRoutes = require('./routes/users');
const uploadRoutes = require('./routes/upload');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();
const PORT = process.env.PORT || 5000;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../public/uploads/applications'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    // Accept only PDF, DOC, DOCX files
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed for resumes'));
    }
  }
});

// Security middleware with CSP configuration for job application forms
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://cdn.tailwindcss.com",
        "https://atsapi.workisy.in"
      ],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://cdn.tailwindcss.com"
      ],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: [
        "'self'",
        "https://atsapi.workisy.in"
      ],
      fontSrc: ["'self'", "https:", "data:"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Logging middleware
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Serve favicon
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Workisy Backend Server is running',
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);

// Job listings route for SEO-friendly URLs
app.get('/api/job-listings/:jobSlug/apply', (req, res) => {
  // Extract job ID from the URL path
  const jobSlug = req.params.jobSlug;
  const slugParts = jobSlug.split('-');
  const jobId = slugParts[slugParts.length - 1]; // Get the last part
  
  console.log('Job application URL accessed:', req.path);
  console.log('Job slug:', jobSlug);
  console.log('Extracted job ID:', jobId);
  
  // Read and serve the HTML template
  const htmlPath = path.join(__dirname, 'views', 'job-application.html');
  
  try {
    let html = fs.readFileSync(htmlPath, 'utf8');
    
    // Replace placeholders with actual values
    html = html.replace(/{{JOB_SLUG}}/g, jobSlug);
    html = html.replace(/{{JOB_ID}}/g, jobId);
    
    res.send(html);
  } catch (error) {
    console.error('Error reading HTML template:', error);
    res.status(500).send('Error loading application form');
  }
});

// Handle job application submissions
app.post('/api/job-listings/:jobSlug/apply', upload.single('resume'), (req, res) => {
  const jobSlug = req.params.jobSlug;
  // Extract job ID from the end of the slug (before 'apply' if present)
  const slugParts = jobSlug.split('-');
  const jobId = slugParts[slugParts.length - 1]; // Get the last part
  
  console.log('Job application submitted:', req.path);
  console.log('Job slug:', jobSlug);
  console.log('Job ID:', jobId);
  console.log('Application data:', req.body);
  console.log('Resume file:', req.file);
  
  try {
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'currentLocation'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        missingFields: missingFields
      });
    }
    
    // Here you would typically:
    // 1. Save application data to database
    // 2. Save resume file path
    // 3. Send confirmation email to candidate
    // 4. Notify the employer
    // 5. Log the application
    
    const applicationData = {
      jobId: jobId,
      jobSlug: jobSlug,
      ...req.body,
      resumePath: req.file ? req.file.path : null,
      resumeFilename: req.file ? req.file.filename : null,
      submittedAt: new Date().toISOString()
    };
    
    console.log('Processed application data:', applicationData);
    
    // Return success response
    res.json({
      success: true,
      message: 'Application submitted successfully',
      jobId: jobId,
      jobSlug: jobSlug,
      applicationId: `APP-${Date.now()}-${jobId}`,
      submittedAt: new Date().toISOString(),
      candidateEmail: req.body.email
    });
    
  } catch (error) {
    console.error('Error processing application:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process application',
      error: error.message
    });
  }
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Workisy Backend Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
