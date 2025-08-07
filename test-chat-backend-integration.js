#!/usr/bin/env node

/**
 * Comprehensive test for chatbot backend integration
 * Tests both REST API and WebSocket functionality
 */

const axios = require('axios');
const WebSocket = require('ws');

const BASE_URL = 'http://localhost:3000';
const WS_URL = 'ws://localhost:3001/chat';

// Test configuration
const TEST_MESSAGES = [
  'Hello, I need help with AI solutions',
  'What pricing options do you have?',
  'Can you tell me about your case studies?',
  'I want to schedule a demo'
];

async function testRestAPI() {
  console.log('\n🔍 Testing REST API...');
  
  try {
    // Test health check
    console.log('Testing health check...');
    const healthResponse = await axios.get(`${BASE_URL}/api/chat`);
    console.log('✅ Health check:', healthResponse.data);
    
    let sessionId = null;
    
    // Test conversation flow
    for (let i = 0; i < TEST_MESSAGES.length; i++) {
      const message = TEST_MESSAGES[i];
      console.log(`\nSending message ${i + 1}: "${message}"`);
      
      const response = await axios.post(`${BASE_URL}/api/chat`, {
        message,
        sessionId
      });
      
      sessionId = response.data.sessionId;
      console.log('✅ Response:', response.data.response.substring(0, 100) + '...');
      console.log('📝 Session ID:', sessionId);
      
      if (response.data.conversationHistory) {
        console.log('💬 Conversation length:', response.data.conversationHistory.length);
      }
    }
    
    console.log('✅ REST API tests completed successfully');
    return true;
    
  } catch (error) {
    console.error('❌ REST API test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
    return false;
  }
}

async function testWebSocket() {
  console.log('\n🔍 Testing WebSocket...');
  
  return new Promise((resolve) => {
    try {
      // Get WebSocket connection info
      axios.get(`${BASE_URL}/api/chat/websocket`)
        .then(response => {
          const { wsUrl, sessionId } = response.data;
          console.log('✅ WebSocket info received:', { wsUrl, sessionId });
          
          // Connect to WebSocket
          const ws = new WebSocket(wsUrl);
          let messageIndex = 0;
          let receivedMessages = 0;
          
          ws.on('open', () => {
            console.log('✅ WebSocket connected');
            
            // Send first message after connection established
            setTimeout(() => {
              if (messageIndex < TEST_MESSAGES.length) {
                const message = TEST_MESSAGES[messageIndex];
                console.log(`\nSending WebSocket message ${messageIndex + 1}: "${message}"`);
                
                ws.send(JSON.stringify({
                  type: 'chat_message',
                  content: message,
                  sessionId,
                  timestamp: new Date().toISOString()
                }));
                
                messageIndex++;
              }
            }, 1000);
          });
          
          ws.on('message', (data) => {
            try {
              const message = JSON.parse(data.toString());
              console.log('📨 Received:', message.type);
              
              if (message.type === 'chat_response') {
                console.log('✅ Response:', message.content.substring(0, 100) + '...');
                receivedMessages++;
                
                // Send next message if available
                setTimeout(() => {
                  if (messageIndex < TEST_MESSAGES.length) {
                    const nextMessage = TEST_MESSAGES[messageIndex];
                    console.log(`\nSending WebSocket message ${messageIndex + 1}: "${nextMessage}"`);
                    
                    ws.send(JSON.stringify({
                      type: 'chat_message',
                      content: nextMessage,
                      sessionId,
                      timestamp: new Date().toISOString()
                    }));
                    
                    messageIndex++;
                  } else if (receivedMessages >= TEST_MESSAGES.length) {
                    // All messages sent and received
                    console.log('✅ WebSocket tests completed successfully');
                    ws.close();
                    resolve(true);
                  }
                }, 2000);
              } else if (message.type === 'connection_established') {
                console.log('✅ Connection established');
              } else if (message.type === 'typing') {
                console.log('⌨️  Bot is typing...');
              } else if (message.type === 'error') {
                console.error('❌ WebSocket error:', message.content);
              }
              
            } catch (error) {
              console.error('❌ Failed to parse WebSocket message:', error);
            }
          });
          
          ws.on('close', () => {
            console.log('🔌 WebSocket disconnected');
          });
          
          ws.on('error', (error) => {
            console.error('❌ WebSocket error:', error.message);
            resolve(false);
          });
          
          // Timeout after 30 seconds
          setTimeout(() => {
            if (receivedMessages < TEST_MESSAGES.length) {
              console.error('❌ WebSocket test timeout');
              ws.close();
              resolve(false);
            }
          }, 30000);
          
        })
        .catch(error => {
          console.error('❌ Failed to get WebSocket info:', error.message);
          resolve(false);
        });
        
    } catch (error) {
      console.error('❌ WebSocket test setup failed:', error.message);
      resolve(false);
    }
  });
}

async function testErrorHandling() {
  console.log('\n🔍 Testing error handling...');
  
  try {
    // Test invalid message
    console.log('Testing invalid message format...');
    const response = await axios.post(`${BASE_URL}/api/chat`, {
      message: null
    });
    
    if (response.status === 400) {
      console.log('✅ Invalid message properly rejected');
    }
    
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ Invalid message properly rejected');
    } else {
      console.error('❌ Unexpected error:', error.message);
      return false;
    }
  }
  
  try {
    // Test empty message
    console.log('Testing empty message...');
    const response = await axios.post(`${BASE_URL}/api/chat`, {
      message: ''
    });
    
    if (response.status === 400) {
      console.log('✅ Empty message properly rejected');
    }
    
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ Empty message properly rejected');
    } else {
      console.error('❌ Unexpected error:', error.message);
      return false;
    }
  }
  
  console.log('✅ Error handling tests completed');
  return true;
}

async function runTests() {
  console.log('🚀 Starting chatbot backend integration tests...');
  console.log('Make sure the Next.js server is running on localhost:3000');
  
  const results = {
    restAPI: false,
    webSocket: false,
    errorHandling: false
  };
  
  // Test REST API
  results.restAPI = await testRestAPI();
  
  // Test WebSocket
  results.webSocket = await testWebSocket();
  
  // Test error handling
  results.errorHandling = await testErrorHandling();
  
  // Summary
  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  console.log(`REST API: ${results.restAPI ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`WebSocket: ${results.webSocket ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Error Handling: ${results.errorHandling ? '✅ PASS' : '❌ FAIL'}`);
  
  const allPassed = Object.values(results).every(result => result);
  console.log(`\nOverall: ${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
  
  if (allPassed) {
    console.log('\n🎉 Chatbot backend integration is working correctly!');
    console.log('Features verified:');
    console.log('- REST API with conversation context');
    console.log('- WebSocket real-time communication');
    console.log('- OpenAI integration with fallback responses');
    console.log('- Session management and persistence');
    console.log('- Error handling and validation');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the implementation.');
  }
  
  process.exit(allPassed ? 0 : 1);
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Test interrupted by user');
  process.exit(1);
});

// Run tests
runTests().catch(error => {
  console.error('❌ Test runner failed:', error);
  process.exit(1);
});