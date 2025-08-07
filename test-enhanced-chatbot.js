#!/usr/bin/env node

/**
 * Test script for enhanced chatbot intent handling and fallback system
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

// Test cases for different intents and fallback scenarios
const testCases = [
  // Intent recognition tests
  {
    name: 'Service Info Intent',
    message: 'What AI solutions do you offer?',
    expectedIntent: 'service_info_general',
    expectedActions: ['show_solutions']
  },
  {
    name: 'Credit Scoring Intent',
    message: 'Tell me about credit scoring',
    expectedIntent: 'service_credit_scoring',
    expectedActions: ['schedule_demo', 'show_case_study']
  },
  {
    name: 'Pricing Intent',
    message: 'How much does it cost?',
    expectedIntent: 'pricing_general',
    expectedActions: ['schedule_demo', 'contact_sales']
  },
  {
    name: 'Demo Request Intent',
    message: 'I want to schedule a demo',
    expectedIntent: 'demo_request',
    expectedActions: ['schedule_demo', 'contact_sales', 'escalate_human']
  },
  {
    name: 'Case Studies Intent',
    message: 'Show me some success stories',
    expectedIntent: 'case_studies_general',
    expectedActions: ['show_detailed_case_study', 'schedule_demo']
  },
  
  // Fallback system tests
  {
    name: 'Technical Fallback',
    message: 'How do I integrate your API with my system?',
    expectedFallback: true,
    expectedActions: ['schedule_technical_demo', 'contact_technical_team', 'show_integration_examples']
  },
  {
    name: 'Urgent Fallback',
    message: 'This is urgent, I need help immediately',
    expectedFallback: true,
    expectedActions: ['escalate_urgent', 'priority_callback', 'emergency_support']
  },
  {
    name: 'Pricing Fallback',
    message: 'I need detailed pricing for enterprise deployment',
    expectedFallback: true,
    expectedActions: ['schedule_pricing_demo', 'contact_sales', 'show_roi_calculator']
  },
  {
    name: 'Business Fallback',
    message: 'How can AI improve our company revenue?',
    expectedFallback: true,
    expectedActions: ['show_business_cases', 'calculate_roi', 'schedule_business_demo']
  },
  {
    name: 'Generic Fallback',
    message: 'I have some questions about your company',
    expectedFallback: true,
    expectedActions: ['clarify_needs', 'show_solutions', 'contact_specialist', 'schedule_demo']
  }
];

// Human escalation test cases
const escalationTestCases = [
  {
    name: 'Technical Escalation',
    reason: 'technical_question',
    expectedActions: ['contact_technical_team', 'schedule_technical_demo']
  },
  {
    name: 'Pricing Escalation',
    reason: 'pricing_discussion',
    expectedActions: ['contact_sales', 'schedule_pricing_demo']
  },
  {
    name: 'Urgent Escalation',
    reason: 'urgent_request',
    expectedActions: ['priority_callback', 'emergency_support']
  },
  {
    name: 'General Escalation',
    reason: 'user_requested',
    expectedActions: ['contact_sales', 'schedule_call', 'send_email']
  }
];

async function testChatAPI() {
  console.log('🤖 Testing Enhanced Chatbot Intent Handling and Fallback System\n');
  
  let passed = 0;
  let failed = 0;
  
  // Test chat API endpoint
  for (const testCase of testCases) {
    try {
      console.log(`Testing: ${testCase.name}`);
      console.log(`Message: "${testCase.message}"`);
      
      const response = await axios.post(`${BASE_URL}/api/chat`, {
        message: testCase.message,
        sessionId: `test_${Date.now()}`
      });
      
      const data = response.data;
      
      // Check response structure
      if (!data.response || typeof data.response !== 'string') {
        throw new Error('Invalid response structure');
      }
      
      console.log(`Response: ${data.response.substring(0, 100)}...`);
      
      // Check intent recognition
      if (testCase.expectedIntent) {
        if (data.intent === testCase.expectedIntent) {
          console.log(`✅ Intent correctly recognized: ${data.intent}`);
        } else {
          console.log(`❌ Expected intent: ${testCase.expectedIntent}, got: ${data.intent || 'none'}`);
          failed++;
          continue;
        }
      }
      
      // Check fallback system
      if (testCase.expectedFallback && !data.intent) {
        console.log('✅ Fallback system activated correctly');
      }
      
      // Check actions
      if (testCase.expectedActions && data.actions) {
        const hasExpectedActions = testCase.expectedActions.some(action => 
          data.actions.includes(action)
        );
        if (hasExpectedActions) {
          console.log(`✅ Expected actions found: ${data.actions.join(', ')}`);
        } else {
          console.log(`❌ Expected actions: ${testCase.expectedActions.join(', ')}, got: ${data.actions.join(', ')}`);
          failed++;
          continue;
        }
      }
      
      passed++;
      console.log('✅ Test passed\n');
      
    } catch (error) {
      console.log(`❌ Test failed: ${error.message}\n`);
      failed++;
    }
  }
  
  // Test escalation endpoint
  console.log('🚨 Testing Human Escalation System\n');
  
  for (const testCase of escalationTestCases) {
    try {
      console.log(`Testing: ${testCase.name}`);
      console.log(`Reason: ${testCase.reason}`);
      
      const response = await axios.post(`${BASE_URL}/api/chat/escalate`, {
        sessionId: `test_escalation_${Date.now()}`,
        reason: testCase.reason,
        userMessage: 'Test escalation request',
        conversationHistory: []
      });
      
      const data = response.data;
      
      // Check response structure
      if (!data.response || !data.escalated) {
        throw new Error('Invalid escalation response structure');
      }
      
      console.log(`Response: ${data.response.substring(0, 100)}...`);
      console.log(`Escalation ID: ${data.escalationId}`);
      console.log(`Estimated Response Time: ${data.estimatedResponseTime}`);
      
      // Check suggested actions
      if (testCase.expectedActions && data.suggestedActions) {
        const hasExpectedActions = testCase.expectedActions.some(action => 
          data.suggestedActions.includes(action)
        );
        if (hasExpectedActions) {
          console.log(`✅ Expected escalation actions found: ${data.suggestedActions.join(', ')}`);
        } else {
          console.log(`❌ Expected actions: ${testCase.expectedActions.join(', ')}, got: ${data.suggestedActions.join(', ')}`);
          failed++;
          continue;
        }
      }
      
      passed++;
      console.log('✅ Escalation test passed\n');
      
    } catch (error) {
      console.log(`❌ Escalation test failed: ${error.message}\n`);
      failed++;
    }
  }
  
  // Test health check
  try {
    console.log('🏥 Testing Health Check');
    const response = await axios.get(`${BASE_URL}/api/chat`);
    const data = response.data;
    
    if (data.status === 'healthy') {
      console.log('✅ Health check passed');
      console.log(`Active sessions: ${data.activeSessions}`);
      console.log(`OpenAI configured: ${data.openaiConfigured}`);
      passed++;
    } else {
      console.log('❌ Health check failed');
      failed++;
    }
  } catch (error) {
    console.log(`❌ Health check failed: ${error.message}`);
    failed++;
  }
  
  // Summary
  console.log('\n📊 Test Summary');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%`);
  
  if (failed === 0) {
    console.log('\n🎉 All tests passed! Enhanced chatbot system is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the implementation.');
    process.exit(1);
  }
}

// Run tests
if (require.main === module) {
  testChatAPI().catch(error => {
    console.error('Test execution failed:', error);
    process.exit(1);
  });
}

module.exports = { testChatAPI };