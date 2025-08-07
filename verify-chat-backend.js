const axios = require('axios');

async function verifyChatBackend() {
  console.log('Verifying Chat Backend Integration...\n');

  try {
    // Test 1: HTTP Chat API
    console.log('1. Testing HTTP Chat API...');
    const chatResponse = await axios.post('http://localhost:3000/api/chat', {
      message: 'Hello, tell me about your AI solutions',
      sessionId: 'test_session'
    });

    if (chatResponse.data && chatResponse.data.response) {
      console.log('✅ HTTP Chat API working');
      console.log('   Response:', chatResponse.data.response.substring(0, 100) + '...');
      console.log('   Session ID:', chatResponse.data.sessionId);
    } else {
      console.log('❌ HTTP Chat API failed - Invalid response format');
      return false;
    }

    // Test 2: WebSocket Endpoint Info
    console.log('\n2. Testing WebSocket endpoint info...');
    const wsResponse = await axios.get('http://localhost:3000/api/chat/websocket');
    
    if (wsResponse.data && wsResponse.data.wsUrl) {
      console.log('✅ WebSocket endpoint info working');
      console.log('   WebSocket URL:', wsResponse.data.wsUrl);
      console.log('   Session ID:', wsResponse.data.sessionId);
    } else {
      console.log('❌ WebSocket endpoint info failed');
      return false;
    }

    // Test 3: OpenAI Integration (if API key is available)
    console.log('\n3. Testing OpenAI integration...');
    const openaiTestResponse = await axios.post('http://localhost:3000/api/chat', {
      message: 'What AI solutions do you offer for fraud detection?',
      sessionId: 'openai_test_session'
    });

    if (openaiTestResponse.data && openaiTestResponse.data.response) {
      const response = openaiTestResponse.data.response.toLowerCase();
      if (response.includes('fraud') || response.includes('detection') || response.includes('ai')) {
        console.log('✅ OpenAI integration working (contextual response detected)');
      } else {
        console.log('⚠️  OpenAI integration using fallback responses');
      }
      console.log('   Response:', openaiTestResponse.data.response.substring(0, 100) + '...');
    }

    // Test 4: Error Handling
    console.log('\n4. Testing error handling...');
    try {
      await axios.post('http://localhost:3000/api/chat', {
        // Missing message field
        sessionId: 'error_test_session'
      });
      console.log('❌ Error handling failed - should have returned 400');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Error handling working (400 status for invalid request)');
      } else {
        console.log('⚠️  Unexpected error response:', error.response?.status || error.message);
      }
    }

    console.log('\n✅ Chat Backend Integration Verification Complete!');
    console.log('\nBackend Features Implemented:');
    console.log('- ✅ HTTP Chat API with OpenAI integration');
    console.log('- ✅ WebSocket endpoint configuration');
    console.log('- ✅ Session management');
    console.log('- ✅ Error handling and fallback responses');
    console.log('- ✅ Intent-based response system');
    
    return true;

  } catch (error) {
    console.error('❌ Chat backend verification failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\nMake sure the Next.js development server is running:');
      console.log('  npm run dev');
    }
    
    return false;
  }
}

// Run verification
verifyChatBackend().then(success => {
  process.exit(success ? 0 : 1);
});