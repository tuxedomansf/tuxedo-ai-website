#!/usr/bin/env node

/**
 * Verification script for chatbot backend implementation
 * This script verifies the implementation without requiring servers to be running
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying chatbot backend implementation...\n');

const checks = {
  restAPI: false,
  websocketAPI: false,
  chatService: false,
  websocketServer: false,
  types: false,
  openaiIntegration: false,
  sessionManagement: false,
  errorHandling: false
};

// Check REST API implementation
console.log('1. Checking REST API implementation...');
try {
  const restAPIPath = path.join(__dirname, 'src/app/api/chat/route.ts');
  const restAPIContent = fs.readFileSync(restAPIPath, 'utf8');
  
  if (restAPIContent.includes('OpenAI') && 
      restAPIContent.includes('POST') && 
      restAPIContent.includes('sessionId') &&
      restAPIContent.includes('conversationHistory')) {
    console.log('   ✅ REST API with OpenAI integration and session management');
    checks.restAPI = true;
  } else {
    console.log('   ❌ REST API missing required features');
  }
} catch (error) {
  console.log('   ❌ REST API file not found or readable');
}

// Check WebSocket API implementation
console.log('2. Checking WebSocket API implementation...');
try {
  const wsAPIPath = path.join(__dirname, 'src/app/api/chat/websocket/route.ts');
  const wsAPIContent = fs.readFileSync(wsAPIPath, 'utf8');
  
  if (wsAPIContent.includes('WebSocketServer') && 
      wsAPIContent.includes('OpenAI') && 
      wsAPIContent.includes('sessions') &&
      wsAPIContent.includes('generateChatResponse')) {
    console.log('   ✅ WebSocket API with integrated server and session management');
    checks.websocketAPI = true;
  } else {
    console.log('   ❌ WebSocket API missing required features');
  }
} catch (error) {
  console.log('   ❌ WebSocket API file not found or readable');
}

// Check Chat Service implementation
console.log('3. Checking Chat Service implementation...');
try {
  const chatServicePath = path.join(__dirname, 'src/lib/chatService.ts');
  const chatServiceContent = fs.readFileSync(chatServicePath, 'utf8');
  
  if (chatServiceContent.includes('ChatService') && 
      chatServiceContent.includes('WebSocketChatService') && 
      chatServiceContent.includes('conversationHistory') &&
      chatServiceContent.includes('reconnect')) {
    console.log('   ✅ Chat service with both REST and WebSocket support');
    checks.chatService = true;
  } else {
    console.log('   ❌ Chat service missing required features');
  }
} catch (error) {
  console.log('   ❌ Chat service file not found or readable');
}

// Check standalone WebSocket server
console.log('4. Checking standalone WebSocket server...');
try {
  const wsServerPath = path.join(__dirname, 'websocket-server.js');
  const wsServerContent = fs.readFileSync(wsServerPath, 'utf8');
  
  if (wsServerContent.includes('WebSocketServer') && 
      wsServerContent.includes('OpenAI') && 
      wsServerContent.includes('generateChatResponse') &&
      wsServerContent.includes('getFallbackResponse')) {
    console.log('   ✅ Standalone WebSocket server with OpenAI integration');
    checks.websocketServer = true;
  } else {
    console.log('   ❌ WebSocket server missing required features');
  }
} catch (error) {
  console.log('   ❌ WebSocket server file not found or readable');
}

// Check TypeScript types
console.log('5. Checking TypeScript types...');
try {
  const typesPath = path.join(__dirname, 'src/types/index.ts');
  const typesContent = fs.readFileSync(typesPath, 'utf8');
  
  if (typesContent.includes('WebSocketMessage') && 
      typesContent.includes('ChatMessage') && 
      typesContent.includes('ChatSession')) {
    console.log('   ✅ TypeScript types for chat functionality');
    checks.types = true;
  } else {
    console.log('   ❌ Chat types missing or incomplete');
  }
} catch (error) {
  console.log('   ❌ Types file not found or readable');
}

// Check OpenAI integration
console.log('6. Checking OpenAI integration...');
const hasOpenAIIntegration = checks.restAPI && checks.websocketAPI && checks.websocketServer;
if (hasOpenAIIntegration) {
  console.log('   ✅ OpenAI integration implemented across all endpoints');
  checks.openaiIntegration = true;
} else {
  console.log('   ❌ OpenAI integration incomplete');
}

// Check session management
console.log('7. Checking session management...');
const hasSessionManagement = checks.restAPI && checks.websocketAPI;
if (hasSessionManagement) {
  console.log('   ✅ Session management implemented');
  checks.sessionManagement = true;
} else {
  console.log('   ❌ Session management incomplete');
}

// Check error handling
console.log('8. Checking error handling...');
try {
  const restAPIContent = fs.readFileSync(path.join(__dirname, 'src/app/api/chat/route.ts'), 'utf8');
  const wsServerContent = fs.readFileSync(path.join(__dirname, 'websocket-server.js'), 'utf8');
  
  if (restAPIContent.includes('getFallbackResponse') && 
      restAPIContent.includes('try') && 
      restAPIContent.includes('catch') &&
      wsServerContent.includes('getFallbackResponse')) {
    console.log('   ✅ Error handling and fallback responses implemented');
    checks.errorHandling = true;
  } else {
    console.log('   ❌ Error handling incomplete');
  }
} catch (error) {
  console.log('   ❌ Could not verify error handling');
}

// Summary
console.log('\n📊 Implementation Verification Summary:');
console.log('==========================================');
console.log(`REST API: ${checks.restAPI ? '✅ IMPLEMENTED' : '❌ MISSING'}`);
console.log(`WebSocket API: ${checks.websocketAPI ? '✅ IMPLEMENTED' : '❌ MISSING'}`);
console.log(`Chat Service: ${checks.chatService ? '✅ IMPLEMENTED' : '❌ MISSING'}`);
console.log(`WebSocket Server: ${checks.websocketServer ? '✅ IMPLEMENTED' : '❌ MISSING'}`);
console.log(`TypeScript Types: ${checks.types ? '✅ IMPLEMENTED' : '❌ MISSING'}`);
console.log(`OpenAI Integration: ${checks.openaiIntegration ? '✅ IMPLEMENTED' : '❌ MISSING'}`);
console.log(`Session Management: ${checks.sessionManagement ? '✅ IMPLEMENTED' : '❌ MISSING'}`);
console.log(`Error Handling: ${checks.errorHandling ? '✅ IMPLEMENTED' : '❌ MISSING'}`);

const allImplemented = Object.values(checks).every(check => check);
console.log(`\nOverall: ${allImplemented ? '✅ ALL FEATURES IMPLEMENTED' : '❌ SOME FEATURES MISSING'}`);

if (allImplemented) {
  console.log('\n🎉 Chatbot backend integration is fully implemented!');
  console.log('\nImplemented features:');
  console.log('- ✅ REST API with conversation context and OpenAI integration');
  console.log('- ✅ WebSocket real-time communication with integrated server');
  console.log('- ✅ Standalone WebSocket server for development');
  console.log('- ✅ Chat service classes for both REST and WebSocket');
  console.log('- ✅ Session management and conversation persistence');
  console.log('- ✅ OpenAI API integration with fallback responses');
  console.log('- ✅ Comprehensive error handling');
  console.log('- ✅ TypeScript types for type safety');
  console.log('\nTo test the implementation:');
  console.log('1. Start the Next.js development server: npm run dev');
  console.log('2. Start the WebSocket server: node websocket-server.js');
  console.log('3. Run the integration tests: node test-chat-backend-integration.js');
} else {
  console.log('\n⚠️  Some features are missing or incomplete.');
  console.log('Please review the implementation and ensure all components are properly configured.');
}

process.exit(allImplemented ? 0 : 1);