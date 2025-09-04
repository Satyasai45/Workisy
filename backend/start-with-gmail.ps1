# Workisy Backend Server with Gmail SMTP
# INSTRUCTIONS: 
# 1. Create .env file with your Gmail credentials
# 2. Run this script

Write-Host "=== Workisy Backend Server with Gmail SMTP ===" -ForegroundColor Green

# Check if .env file exists
if (-not (Test-Path ".env")) {
    Write-Host "❌ ERROR: .env file not found!" -ForegroundColor Red
    Write-Host "Creating .env template for you..." -ForegroundColor Yellow
    Write-Host ""
    
    # Create .env template
    $envContent = @"
# Database Configuration
DATABASE_URL=postgresql://postgres:Sai@123@localhost:5432/lawfirmv1
JWT_SECRET=your-super-secret-jwt-key-workisy-2024
NODE_ENV=development

# Gmail SMTP Configuration for OTP
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM_ADDRESS=your-email@gmail.com
MAIL_FROM_NAME=Workisy

# Server Configuration
PORT=5000
"@
    
    $envContent | Out-File -FilePath ".env" -Encoding UTF8
    Write-Host "✅ Created .env template file" -ForegroundColor Green
    Write-Host ""
    Write-Host "NEXT STEPS:" -ForegroundColor Yellow
    Write-Host "1. Open .env file and replace the Gmail credentials:" -ForegroundColor Cyan
    Write-Host "   - Replace 'your-email@gmail.com' with your real Gmail" -ForegroundColor Cyan
    Write-Host "   - Replace 'your-app-password' with your Gmail App Password" -ForegroundColor Cyan
    Write-Host "2. Run this script again" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "How to get Gmail App Password:" -ForegroundColor Green
    Write-Host "1. Go to: https://myaccount.google.com/apppasswords" -ForegroundColor Cyan
    Write-Host "2. Enable 2-Step Verification if not already enabled" -ForegroundColor Cyan
    Write-Host "3. Generate App Password for 'Mail'" -ForegroundColor Cyan
    Write-Host "4. Use the 16-character password (not your regular Gmail password)" -ForegroundColor Cyan
    exit
}

Write-Host "✅ .env file found" -ForegroundColor Green
Write-Host "✅ Starting server with Gmail SMTP..." -ForegroundColor Green

node src/server.js
