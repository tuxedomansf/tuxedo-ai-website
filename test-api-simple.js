const axios = require('axios');

async function testAPI() {
  try {
    console.log('Testing chat API...');
    
    const response = await axios.post('http://localhost:3000/api/chat', {
      message: 'What are your pricing options?',
      sessionId: null
    });

    console.log('✅ API Response received:');
    console.log('Response:', response.data.response);
    console.log('Session ID:', response.data.sessionId);
    
  } catch (error) {
    if (error.response) {
      console.log('❌ API Error:', error.response.status);
      console.log('Error data:', error.response.data);
    } else {
      console.log('❌ Network Error:', error.message);
    }
  }
}

testAPI();