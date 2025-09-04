const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDatabase() {
  try {
    console.log('🔍 Checking PostgreSQL Database...\n');
    
    // Check Users table
    const users = await prisma.user.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log('👥 REGISTERED USERS:');
    console.log('==================');
    
    if (users.length === 0) {
      console.log('❌ No users found in database');
    } else {
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. User ID: ${user.id}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Phone: ${user.phone || 'Not provided'}`);
        console.log(`   Resume: ${user.resumePath || 'Not uploaded'}`);
        console.log(`   Created: ${user.createdAt}`);
        console.log(`   Updated: ${user.updatedAt}`);
        console.log('   --------------------');
      });
    }
    
    // Check OTP table
    const otps = await prisma.oTP.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      take: 5 // Show only last 5 OTPs
    });
    
    console.log('\n📧 RECENT OTP RECORDS:');
    console.log('=====================');
    
    if (otps.length === 0) {
      console.log('❌ No OTP records found');
    } else {
      otps.forEach((otp, index) => {
        console.log(`\n${index + 1}. OTP ID: ${otp.id}`);
        console.log(`   Email: ${otp.email}`);
        console.log(`   Phone: ${otp.phone || 'Not provided'}`);
        console.log(`   OTP Code: ${otp.otpCode}`);
        console.log(`   Used: ${otp.isUsed ? 'Yes' : 'No'}`);
        console.log(`   Expires: ${otp.expiresAt}`);
        console.log(`   Created: ${otp.createdAt}`);
        console.log('   --------------------');
      });
    }
    
    console.log('\n✅ Database check completed!');
    
  } catch (error) {
    console.error('❌ Error checking database:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();
