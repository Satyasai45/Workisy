@echo off
echo Starting Workisy Backend Server with SendGrid SMTP...

REM Load environment variables from .env file if it exists
if exist .env (
    echo Loading environment variables from .env file...
    for /f "usebackq tokens=1,2 delims==" %%a in (.env) do (
        set %%a=%%b
    )
) else (
    echo .env file not found. Please create one from .env.example
    echo Using default values...
    set DATABASE_URL=postgresql://postgres:Sai@123@localhost:5432/workisy
    set JWT_SECRET=your-super-secret-jwt-key
    set PORT=5000
    set FRONTEND_URL=http://localhost:5173
    set MAIL_DRIVER=smtp
    set MAIL_HOST=smtp.sendgrid.net
    set MAIL_PORT=587
    set MAIL_USERNAME=apikey
    set MAIL_PASSWORD=%SENDGRID_API_KEY%
    set MAIL_ENCRYPTION=tls
    set MAIL_FROM_ADDRESS=no-reply@workisy.com
    set MAIL_FROM_NAME=ATS OTP
)

echo Environment variables set for SendGrid SMTP...
echo Starting server...
node src/server.js