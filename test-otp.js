const axios = require('axios');

async function testOTP() {
  try {
    console.log('Testing OTP endpoint...');
    const response = await axios.post('http://localhost:5000/api/auth/send-otp', {
      email: 'test@example.com',
      mobile: '1234567890'
    });
    console.log('✅ Success:', response.data);
  } catch (error) {
    console.log('❌ Error:', error.response?.data || error.message);
  }
}

testOTP();
