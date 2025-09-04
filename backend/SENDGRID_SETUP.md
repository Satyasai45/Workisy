# SendGrid Email Configuration Setup

## Overview
Your Workisy backend is now configured to use SendGrid for sending OTP emails and welcome emails. Currently, it's running in console mode (emails are logged to the console instead of being sent).

## Steps to Enable SendGrid Email Sending

### 1. Create a SendGrid Account
1. Go to [SendGrid.com](https://sendgrid.com)
2. Sign up for a free account (allows 100 emails/day)
3. Verify your email address

### 2. Create an API Key
1. Log into your SendGrid dashboard
2. Go to **Settings** → **API Keys**
3. Click **Create API Key**
4. Choose **Restricted Access**
5. Give it a name like "Workisy Backend"
6. Under **Mail Send**, select **Full Access**
7. Click **Create & View**
8. **IMPORTANT**: Copy the API key immediately (you won't be able to see it again)

### 3. Configure Your .env File
Replace `your-sendgrid-api-key-here` in your `.env` file with your actual SendGrid API key:

```env
MAIL_PASSWORD=SG.your-actual-sendgrid-api-key-here
```

### 4. Verify Sender Identity (Important!)
SendGrid requires you to verify your sender email address:

1. In SendGrid dashboard, go to **Settings** → **Sender Authentication**
2. Click **Verify a Single Sender**
3. Fill in the form with:
   - **From Name**: Workisy
   - **From Email**: your-email@domain.com (use a real email you own)
   - **Reply To**: your-email@domain.com
   - **Company Address**: Your company address
4. Check your email and click the verification link

### 5. Update .env File with Verified Email
After verification, update your `.env` file:

```env
MAIL_FROM_ADDRESS=your-verified-email@domain.com
```

### 6. Restart Your Server
After updating the `.env` file, restart your server:

```bash
# Stop the current server (Ctrl+C)
# Then restart it
npm start
```

## Testing Email Functionality

Once configured, test the email functionality:

1. Go to your frontend application
2. Try to register/login with OTP
3. Check your email inbox for the OTP code
4. Check the server console for success messages

## Troubleshooting

### Common Issues:

1. **"Invalid API Key"**: Make sure you copied the full API key including the "SG." prefix
2. **"Sender not verified"**: Complete the sender verification process
3. **"Email not received"**: Check spam folder, verify sender email is correct
4. **"Rate limit exceeded"**: Free SendGrid accounts have a 100 emails/day limit

### Console Mode vs Email Mode:
- **Console Mode**: Emails are logged to the server console (current state)
- **Email Mode**: Emails are actually sent via SendGrid (after configuration)

## Alternative: Gmail SMTP (If you prefer)

If you prefer to use Gmail instead of SendGrid, update your `.env` file:

```env
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-gmail@gmail.com
MAIL_PASSWORD=your-gmail-app-password
MAIL_FROM_ADDRESS=your-gmail@gmail.com
MAIL_FROM_NAME=Workisy
```

**Note**: For Gmail, you need to:
1. Enable 2-factor authentication
2. Generate an App Password (not your regular password)
3. Use the App Password in MAIL_PASSWORD

## Current Status
✅ Database connection fixed (workisy)
✅ 500 Internal Server Error resolved
✅ Login data storage working
✅ SendGrid configuration ready (needs API key)
⏳ Email sending (pending SendGrid setup)
