const WebSocket = require('ws');

// Test WebSocket chat functionality
async function testWebSocketChat() {
  console.log('Testing WebSocket Chat Backend Integration...\n');

  try {
    // Test 1: Connect to WebSocket server
    console.log('1. Testing WebSocket connection...');
    const ws = new WebSocket('ws://localhost:3001/chat?sessionId=test_session_123');

    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Connection timeout'));
      }, 5000);

      ws.on('open', () => {
        clearTimeout(timeout);
        console.log('✅ WebSocket connected successfully');
        resolve();
      });

      ws.on('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });

    // Test 2: Receive welcome message
    console.log('\n2. Testing welcome message...');
    await new Promise((resolve) => {
      ws.on('message', (data) => {
        const message = JSON.parse(data.toString());
        if (message.type === 'connection_established') {
          console.log('✅ Received welcome message:', message.message);
          resolve();
        }
      });
    });

    // Test 3: Send chat message and receive response
    console.log('\n3. Testing chat message exchange...');
    
    const testMessages = [
      'Hello, tell me about your AI solutions',
      'What is your pricing?',
      'Can you schedule a demo?'
    ];

    for (const testMessage of testMessages) {
      console.log(`\nSending: "${testMessage}"`);
      
      ws.send(JSON.stringify({
        type: 'chat_message',
        content: testMessage,
        sessionId: 'test_session_123',
        timestamp: new Date().toISOString()
      }));

      // Wait for response
      await new Promise((resolve) => {
        const messageHandler = (data) => {
          const message = JSON.parse(data.toString());
          if (message.type === 'typing') {
            console.log('⏳ Bot is typing...');
          } else if (message.type === 'chat_response') {
            console.log('✅ Received response:', message.content.substring(0, 100) + '...');
            ws.off('message', messageHandler);
            resolve();
          } else if (message.type === 'error') {
            console.log('❌ Error response:', message.content);
            ws.off('message', messageHandler);
            resolve();
          }
        };
        ws.on('message', messageHandler);
      });

      // Wait a bit between messages
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Test 4: Test error handling
    console.log('\n4. Testing error handling...');
    ws.send(JSON.stringify({
      type: 'invalid_message_type',
      content: 'This should trigger an error',
      sessionId: 'test_session_123'
    }));

    await new Promise((resolve) => {
      const messageHandler = (data) => {
        const message = JSON.parse(data.toString());
        if (message.type === 'error') {
          console.log('✅ Error handling works:', message.content);
          ws.off('message', messageHandler);
          resolve();
        }
      };
      ws.on('message', messageHandler);
    });

    // Close connection
    ws.close();
    console.log('\n✅ All WebSocket tests passed!');

  } catch (error) {
    console.error('❌ WebSocket test failed:', error.message);
    
    // Test HTTP fallback
    console.log('\n5. Testing HTTP API fallback...');
    try {
      const axios = require('axios');
      const response = await axios.post('http://localhost:3000/api/chat', {
        message: 'Hello, testing HTTP fallback',
        sessionId: 'test_http_session'
      });
      
      if (response.data && response.data.response) {
        console.log('✅ HTTP API fallback works:', response.data.response.substring(0, 100) + '...');
      } else {
        console.log('❌ HTTP API fallback failed: Invalid response format');
      }
    } catch (httpError) {
      console.error('❌ HTTP API fallback also failed:', httpError.message);
    }
  }
}

// Test WebSocket endpoint info
async function testWebSocketEndpoint() {
  console.log('\n6. Testing WebSocket endpoint info...');
  try {
    const axios = require('axios');
    const response = await axios.get('http://localhost:3000/api/chat/websocket');
    
    if (response.data && response.data.wsUrl) {
      console.log('✅ WebSocket endpoint info:', response.data);
    } else {
      console.log('❌ WebSocket endpoint info failed');
    }
  } catch (error) {
    console.error('❌ WebSocket endpoint test failed:', error.message);
  }
}

// Run tests
async function runTests() {
  console.log('='.repeat(60));
  console.log('TUXEDO AI WEBSOCKET CHAT BACKEND INTEGRATION TEST');
  console.log('='.repeat(60));
  
  await testWebSocketChat();
  await testWebSocketEndpoint();
  
  console.log('\n' + '='.repeat(60));
  console.log('TEST COMPLETE');
  console.log('='.repeat(60));
}

// Check if WebSocket server is running first
const testWs = new WebSocket('ws://localhost:3001/chat');
testWs.on('open', () => {
  testWs.close();
  runTests();
});

testWs.on('error', () => {
  console.log('❌ WebSocket server not running on port 3001');
  console.log('Please start the WebSocket server first:');
  console.log('  node websocket-server.js');
  console.log('\nThen run this test again.');
});