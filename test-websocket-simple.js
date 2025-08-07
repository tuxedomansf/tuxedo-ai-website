#!/usr/bin/env node

const WebSocket = require('ws');

console.log('Testing WebSocket connection to ws://localhost:3001/chat');

const ws = new WebSocket('ws://localhost:3001/chat?sessionId=test123');

ws.on('open', () => {
  console.log('✅ WebSocket connected');
  
  // Send a test message
  ws.send(JSON.stringify({
    type: 'chat_message',
    content: 'Hello, this is a test',
    sessionId: 'test123',
    timestamp: new Date().toISOString()
  }));
});

ws.on('message', (data) => {
  try {
    const message = JSON.parse(data.toString());
    console.log('📨 Received:', message);
    
    if (message.type === 'chat_response') {
      console.log('✅ Test successful!');
      ws.close();
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ Failed to parse message:', error);
  }
});

ws.on('error', (error) => {
  console.error('❌ WebSocket error:', error.message);
  process.exit(1);
});

ws.on('close', () => {
  console.log('🔌 WebSocket disconnected');
});

// Timeout after 10 seconds
setTimeout(() => {
  console.error('❌ Test timeout');
  ws.close();
  process.exit(1);
}, 10000);