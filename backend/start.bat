@echo off
echo Starting Workisy Backend Server...
set DATABASE_URL=postgresql://postgres:Sai@123@localhost:5432/workisy
set JWT_SECRET=your-super-secret-jwt-key
set PORT=5000
set EMAIL_USER=test@workisy.com
set EMAIL_PASS=test123
set FRONTEND_URL=http://localhost:5173
echo Environment variables set...
echo Starting server...
node src/server.js