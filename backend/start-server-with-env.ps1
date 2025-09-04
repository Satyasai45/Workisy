# Workisy Backend Server Startup Script with Environment Variables
# Replace the Gmail credentials below with your actual values

# Database Configuration
$env:DATABASE_URL = "postgresql://postgres:Sai@123@localhost:5432/lawfirmv1"
$env:JWT_SECRET = "your-super-secret-jwt-key-workisy-2024"
$env:NODE_ENV = "development"

# SMTP Configuration for Gmail
# IMPORTANT: Replace these with your actual Gmail credentials:
# 1. your-email@gmail.com - Your Gmail address
# 2. your-app-password - Your Gmail App Password (not your regular password)
$env:MAIL_HOST = "smtp.gmail.com"
$env:MAIL_PORT = "587"
$env:MAIL_USERNAME = "your-email@gmail.com"
$env:MAIL_PASSWORD = "your-app-password"
$env:MAIL_FROM_ADDRESS = "your-email@gmail.com"
$env:MAIL_FROM_NAME = "Workisy"

Write-Host "Starting Workisy Backend Server..." -ForegroundColor Green
Write-Host "SMTP Configuration: Gmail" -ForegroundColor Yellow
Write-Host "IMPORTANT: Make sure to update the Gmail credentials in this script!" -ForegroundColor Red

node src/server.js
