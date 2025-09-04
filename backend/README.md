# Workisy Backend

AI-Powered Job Search Engine Backend built with Node.js, Express, PostgreSQL, and Prisma.

## 🚀 Features

- **User Authentication**: OTP-based login, email/password login, Google OAuth
- **Job Management**: CRUD operations for job postings
- **Resume Upload**: File upload with AI matching
- **Job Matching**: AI-powered job recommendations
- **Search Functionality**: Advanced job search with filters
- **Application Tracking**: Job application management

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/workisy"
   JWT_SECRET="your-super-secret-jwt-key"
   PORT=5000
   ```

4. **Database Setup**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Or run migrations
   npm run db:migrate
   ```

5. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 📁 Project Structure

```
backend/
├── src/
│   ├── controllers/     # API route handlers
│   ├── middleware/      # Custom middleware
│   ├── routes/         # API route definitions
│   ├── services/       # Business logic services
│   ├── utils/          # Utility functions
│   ├── config/         # Configuration files
│   └── server.js       # Main server file
├── prisma/
│   └── schema.prisma   # Database schema
├── public/
│   └── uploads/        # File uploads
└── package.json
```

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/register` - Register new user
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/search` - Search jobs
- `GET /api/jobs/:id` - Get job by ID
- `POST /api/jobs` - Create job (Admin)
- `PUT /api/jobs/:id` - Update job (Admin)
- `DELETE /api/jobs/:id` - Delete job (Admin)

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/applications` - Get user applications
- `POST /api/users/apply/:jobId` - Apply for job

### Upload
- `POST /api/upload/resume` - Upload resume
- `GET /api/upload/resume/matches` - Get job matches
- `DELETE /api/upload/resume/:id` - Delete resume

## 🗄️ Database Schema

### Core Models
- **User**: User accounts and profiles
- **Job**: Job postings and details
- **Resume**: User resume files
- **JobMatch**: AI-generated job matches
- **JobApplication**: Job applications
- **SearchHistory**: User search history
- **OTP**: OTP verification codes

## 🔧 Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- CORS configuration
- Helmet for security headers
- Input validation and sanitization
- Rate limiting (to be implemented)

## 📝 Environment Variables

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/workisy"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"

# Server
PORT=5000
NODE_ENV="development"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Email Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH="./public/uploads"

# CORS
FRONTEND_URL="http://localhost:5173"
```

## 🚀 Deployment

1. Set up PostgreSQL database
2. Configure environment variables
3. Run database migrations
4. Start the server

## 📞 Support

For support and questions, please contact the development team.

## 📄 License

This project is licensed under the ISC License.
