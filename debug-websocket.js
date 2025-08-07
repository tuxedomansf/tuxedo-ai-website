#!/usr/bin/env node

const { WebSocketServer } = require('ws');

// Create WebSocket server
const wss = new WebSocketServer({ 
  port: 3001,
  path: '/chat'
});

console.log('Debug WebSocket server starting on port 3001...');

wss.on('connection', (ws, request) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const sessionId = url.searchParams.get('sessionId') || 'debug-session';
  
  console.log(`WebSocket connected: ${sessionId}`);
  
  // Send welcome message
  ws.send(JSON.stringify({
    type: 'connection_established',
    sessionId,
    message: 'Connected to debug server',
    timestamp: new Date().toISOString()
  }));

  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data.toString());
      console.log(`Received message from ${sessionId}:`, JSON.stringify(message, null, 2));
      
      if (message.type === 'chat_message') {
        console.log('Processing chat message...');
        
        // Send typing indicator
        ws.send(JSON.stringify({
          type: 'typing',
          sessionId,
          timestamp: new Date().toISOString()
        }));

        // Simple response
        const response = `Echo: ${message.content}`;
        
        console.log('Sending response:', response);
        
        // Send response
        ws.send(JSON.stringify({
          type: 'chat_response',
          content: response,
          timestamp: new Date().toISOString(),
          sessionId
        }));
      } else {
        console.log('Unknown message type:', message.type);
        ws.send(JSON.stringify({
          type: 'error',
          content: 'Unknown message type',
          sessionId,
          timestamp: new Date().toISOString()
        }));
      }
    } catch (error) {
      console.error('WebSocket message error:', error);
      ws.send(JSON.stringify({
        type: 'error',
        content: 'Failed to process message',
        sessionId,
        timestamp: new Date().toISOString()
      }));
    }
  });

  ws.on('close', () => {
    console.log(`WebSocket disconnected: ${sessionId}`);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

console.log('Debug WebSocket server ready on ws://localhost:3001/chat');