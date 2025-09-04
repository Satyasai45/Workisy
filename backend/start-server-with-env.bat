@echo off
set "DATABASE_URL=postgresql://postgres:Sai@123@localhost:5432/lawfirmv1"
set "JWT_SECRET=your-super-secret-jwt-key-workisy-2024"
set "NODE_ENV=development"

REM SMTP Configuration for Gmail
REM IMPORTANT: Replace these with your ACTUAL Gmail credentials:
REM 1. Replace "your-email@gmail.com" with your real Gmail address
REM 2. Replace "your-app-password" with your Gmail App Password (16 characters)
REM 3. Make sure 2-Step Verification is enabled in your Google Account
REM 4. Generate App Password from: https://myaccount.google.com/apppasswords
set "MAIL_HOST=smtp.gmail.com"
set "MAIL_PORT=587"
set "MAIL_USERNAME=your-email@gmail.com"
set "MAIL_PASSWORD=your-app-password"
set "MAIL_FROM_ADDRESS=your-email@gmail.com"
set "MAIL_FROM_NAME=Workisy"

echo Starting Workisy Backend Server...
echo SMTP Configuration: Gmail
node src/server.js
