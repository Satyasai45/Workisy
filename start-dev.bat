@echo off
echo Starting Workisy Development Environment...
echo.

echo Starting Backend Server...
cd backend
start "Backend Server" cmd /k "$env:DATABASE_URL='postgresql://postgres:Sai@123@localhost:5432/lawfirmv1'; $env:JWT_SECRET='your-super-secret-jwt-key-workisy-2024'; node src/server.js"

echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo Starting Frontend Server...
cd ..\AI_Workisy
start "Frontend Server" cmd /k "npm run dev"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit...
pause > nul
