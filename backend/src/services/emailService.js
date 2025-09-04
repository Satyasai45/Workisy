const nodemailer = require('nodemailer');

// Create transporter for SendGrid SMTP
const createTransporter = () => {
  // Check if SendGrid SMTP is configured
  if (!process.env.MAIL_HOST || !process.env.MAIL_USERNAME || !process.env.MAIL_PASSWORD) {
    console.log('⚠️  SendGrid SMTP not configured. Using console mode for email testing.');
    return null; // Return null to indicate console mode
  }
  
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT || 587,
    secure: process.env.MAIL_ENCRYPTION === 'ssl', // true for 465, false for other ports
    auth: {
      user: process.env.MAIL_USERNAME,
      pass: process.env.MAIL_PASSWORD
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Send OTP email
const sendOTPEmail = async (email, otpCode) => {
  try {
    const transporter = createTransporter();
    
    // If no transporter (console mode), just log the OTP
    if (!transporter) {
      console.log('\n📧 ===== OTP EMAIL (CONSOLE MODE) =====');
      console.log(`📬 To: ${email}`);
      console.log(`🔐 OTP Code: ${otpCode}`);
      console.log(`⏰ Expires: 5 minutes`);
      console.log('📧 ======================================\n');
      return { success: true, messageId: 'console-mode' };
    }
    
    const mailOptions = {
      from: `"${process.env.MAIL_FROM_NAME || 'Workisy'}" <${process.env.MAIL_FROM_ADDRESS || 'no-reply@workisy.com'}>`,
      to: email,
      subject: 'Workisy - Your OTP Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #7b2ff2; margin: 0;">Workisy</h1>
            <p style="color: #666; margin: 5px 0;">AI-Powered Job Search Engine</p>
          </div>
          
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 20px;">
            <h2 style="color: white; margin: 0 0 20px 0;">Your OTP Code</h2>
            <div style="background: white; padding: 20px; border-radius: 8px; display: inline-block;">
              <h1 style="color: #7b2ff2; font-size: 36px; margin: 0; letter-spacing: 5px;">${otpCode}</h1>
            </div>
            <p style="color: white; margin: 20px 0 0 0; font-size: 14px;">This code will expire in 5 minutes</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #333; margin: 0 0 10px 0;">Important Security Information:</h3>
            <ul style="color: #666; margin: 0; padding-left: 20px;">
              <li>Never share this OTP with anyone</li>
              <li>Workisy will never ask for your OTP via phone or email</li>
              <li>This code is valid for 5 minutes only</li>
              <li>If you didn't request this OTP, please ignore this email</li>
            </ul>
          </div>
          
          <div style="text-align: center; color: #666; font-size: 12px;">
            <p>This is an automated message from Workisy. Please do not reply to this email.</p>
            <p>© 2024 Workisy. All rights reserved.</p>
          </div>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Send welcome email
const sendWelcomeEmail = async (email, name) => {
  try {
    const transporter = createTransporter();
    
    // If no transporter (console mode), just log the welcome message
    if (!transporter) {
      console.log('\n🎉 ===== WELCOME EMAIL (CONSOLE MODE) =====');
      console.log(`📬 To: ${email}`);
      console.log(`👋 Welcome ${name}!`);
      console.log(`✅ Account created and verified successfully`);
      console.log('🎉 ===========================================\n');
      return { success: true, messageId: 'console-mode' };
    }
    
    const mailOptions = {
      from: `"${process.env.MAIL_FROM_NAME || 'Workisy'}" <${process.env.MAIL_FROM_ADDRESS || 'no-reply@workisy.com'}>`,
      to: email,
      subject: 'Welcome to Workisy - Your Account is Ready!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #7b2ff2; margin: 0;">Welcome to Workisy!</h1>
            <p style="color: #666; margin: 5px 0;">AI-Powered Job Search Engine</p>
          </div>
          
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 20px;">
            <h2 style="color: white; margin: 0 0 20px 0;">Hello ${name}!</h2>
            <p style="color: white; margin: 0; font-size: 18px;">Your account has been successfully created and verified.</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #333; margin: 0 0 15px 0;">What's Next?</h3>
            <ul style="color: #666; margin: 0; padding-left: 20px;">
              <li>Complete your profile to get better job matches</li>
              <li>Upload your resume for AI-powered job matching</li>
              <li>Browse through 1.27 million+ job opportunities</li>
              <li>Get personalized job recommendations</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" 
               style="background: #7b2ff2; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Start Job Hunting
            </a>
          </div>
          
          <div style="text-align: center; color: #666; font-size: 12px;">
            <p>Thank you for choosing Workisy!</p>
            <p>© 2024 Workisy. All rights reserved.</p>
          </div>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Welcome email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error('Welcome email sending failed:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendOTPEmail,
  sendWelcomeEmail
};
