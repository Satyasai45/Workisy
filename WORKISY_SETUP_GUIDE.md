# Workisy Setup Guide

## Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- SendGrid account (for email functionality)

## Installation

### 1. Clone the repository
`ash
git clone <repository-url>
cd workisy
`

### 2. Install dependencies
`ash
# Backend dependencies
cd backend
npm install --legacy-peer-deps

# Frontend dependencies
cd ../AI_Workisy
npm install --legacy-peer-deps
`

### 3. Database Setup
1. Install PostgreSQL
2. Create a database named 'workisy'
3. Update the DATABASE_URL in your .env file

### 4. Environment Configuration
Create a .env file in the backend directory based on .env.example:

`ash
# Database Configuration
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/workisy
JWT_SECRET=your-super-secret-jwt-key

# Server Configuration
PORT=5000
FRONTEND_URL=http://localhost:5173

# Email Configuration (SendGrid)
MAIL_DRIVER=smtp
MAIL_HOST=smtp.sendgrid.net
MAIL_PORT=587
MAIL_USERNAME=apikey
MAIL_PASSWORD=SG.your-sendgrid-api-key-here
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=no-reply@workisy.com
MAIL_FROM_NAME=ATS OTP
`

### 5. Run the application
`ash
# Start backend
cd backend
npm start

# Start frontend (in new terminal)
cd AI_Workisy
npm run dev
`

## Security Notes
- Never commit .env files to version control
- Use strong, unique passwords for all services
- Keep your SendGrid API key secure
- Regularly rotate your API keys

## Troubleshooting
- Check that all environment variables are set correctly
- Ensure PostgreSQL is running
- Verify SendGrid API key is valid
- Check console logs for detailed error messages