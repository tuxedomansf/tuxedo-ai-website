const axios = require('axios');

// Test the chat API endpoint
async function testChatAPI() {
  console.log('Testing Chat API...\n');

  const testMessages = [
    'Hello, I need help with AI solutions',
    'What are your pricing options?',
    'Can you tell me about your case studies?',
    'I want to schedule a demo',
    'What AI services do you offer?'
  ];

  try {
    for (const message of testMessages) {
      console.log(`User: ${message}`);
      
      const response = await axios.post('http://localhost:3000/api/chat', {
        message: message,
        sessionId: null
      });

      console.log(`Tuxedo: ${response.data.response}`);
      console.log(`Session ID: ${response.data.sessionId}`);
      console.log('---');
    }
    
    console.log('✅ Chat API test completed successfully!');
  } catch (error) {
    console.error('❌ Chat API test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Test with session continuity
async function testSessionContinuity() {
  console.log('\nTesting Session Continuity...\n');

  let sessionId = null;

  try {
    // First message
    const response1 = await axios.post('http://localhost:3000/api/chat', {
      message: 'Hello, what services do you offer?',
      sessionId: sessionId
    });

    console.log(`User: Hello, what services do you offer?`);
    console.log(`Tuxedo: ${response1.data.response}`);
    sessionId = response1.data.sessionId;
    console.log(`Session ID: ${sessionId}`);
    console.log('---');

    // Second message with same session
    const response2 = await axios.post('http://localhost:3000/api/chat', {
      message: 'Tell me more about pricing',
      sessionId: sessionId
    });

    console.log(`User: Tell me more about pricing`);
    console.log(`Tuxedo: ${response2.data.response}`);
    console.log(`Session ID: ${response2.data.sessionId}`);
    console.log('---');

    console.log('✅ Session continuity test completed successfully!');
  } catch (error) {
    console.error('❌ Session continuity test failed:', error.message);
  }
}

// Run tests
async function runTests() {
  console.log('🤖 Tuxedo AI Chat API Tests\n');
  console.log('Make sure the Next.js development server is running on localhost:3000\n');

  await testChatAPI();
  await testSessionContinuity();
}

runTests();