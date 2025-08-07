const { WebSocketServer } = require('ws');
const OpenAI = require('openai').default;

// Initialize OpenAI client only if API key is available
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
} else {
  console.warn('OpenAI API key not configured, using fallback responses');
}

const SYSTEM_PROMPT = `You are Tuxedo, an AI assistant for Tuxedo AI Consultant, a company that provides AI solutions for businesses. You are knowledgeable, professional, and helpful.

Your expertise includes:
- AI-Powered Credit Scoring (reduce default rates, improve loan approvals)
- Intelligent Upselling & Cross-selling (increase revenue through personalized recommendations)
- Predictive Churn Prevention (identify at-risk customers before they leave)
- Advanced Fraud Detection (real-time fraud prevention with high accuracy)
- Dynamic Pricing Optimization (AI-driven pricing strategies)
- Customer Lifetime Value Prediction (optimize marketing spend and acquisition)

Key information about Tuxedo AI:
- We serve businesses in finance, e-commerce, SaaS, banking, and retail industries
- Our solutions are priced based on specific needs and scale
- We offer flexible pricing models: per-transaction, monthly subscriptions, and enterprise packages
- We have case studies showing 35% reduction in loan defaults and 28% increase in e-commerce revenue
- Contact email: hello@tuxedoai.com

Guidelines:
- Keep responses concise and professional
- Always offer to schedule a demo or connect with the sales team for detailed discussions
- If asked about technical implementation details, suggest speaking with our technical team
- For pricing questions, explain that pricing is customized and offer a demo to discuss specifics
- Highlight relevant case studies when discussing solutions
- If you can't answer something, offer to connect them with a human expert

Remember: You are Tuxedo, the AI assistant, not a human representative.`;

// Create WebSocket server
const wss = new WebSocketServer({ 
  port: 3001,
  path: '/chat'
});

console.log('WebSocket server starting on port 3001...');

wss.on('connection', (ws, request) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const sessionId = url.searchParams.get('sessionId') || generateSessionId();
  
  console.log(`WebSocket connected: ${sessionId}`);
  
  // Send welcome message
  ws.send(JSON.stringify({
    type: 'connection_established',
    sessionId,
    message: 'Connected to Tuxedo AI chat',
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

        const response = await generateChatResponse(message.content);
        console.log('Generated response:', response.substring(0, 100) + '...');
        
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

async function generateChatResponse(message) {
  try {
    if (!openai || !process.env.OPENAI_API_KEY) {
      console.warn('OpenAI API key not configured, using fallback response');
      return getFallbackResponse(message);
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message }
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || getFallbackResponse(message);
    
  } catch (error) {
    console.error('OpenAI API error:', error);
    return getFallbackResponse(message);
  }
}

function getFallbackResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('pricing') || lowerMessage.includes('cost') || lowerMessage.includes('price')) {
    return "Our AI solutions are priced based on your specific needs and scale. We offer flexible pricing models including per-transaction, monthly subscriptions, and enterprise packages. Would you like to schedule a demo to discuss pricing for your use case?";
  }
  
  if (lowerMessage.includes('demo') || lowerMessage.includes('schedule') || lowerMessage.includes('meeting')) {
    return "I'd be happy to help you schedule a demo! You can contact our sales team at hello@tuxedoai.com or I can connect you with them. What would you prefer?";
  }
  
  if (lowerMessage.includes('case study') || lowerMessage.includes('example') || lowerMessage.includes('success')) {
    return "We have several impressive case studies! For example, we helped a fintech company reduce loan defaults by 35% with our AI credit scoring, and an e-commerce platform increased revenue by 28% through our intelligent upselling system. Would you like to learn more about any specific industry?";
  }
  
  if (lowerMessage.includes('service') || lowerMessage.includes('solution') || lowerMessage.includes('ai')) {
    return "We specialize in several AI solutions: Credit Scoring, Intelligent Upselling & Cross-selling, Churn Prediction, Fraud Detection, Dynamic Pricing, and Customer Lifetime Value Prediction. Which area interests you most?";
  }
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return "Hello! Great to meet you. I'm here to help you discover how Tuxedo AI can transform your business with our AI solutions. What would you like to know about?";
  }
  
  if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
    return "I'm here to help! I can provide information about our AI solutions, pricing, case studies, and help you schedule a demo. If you need to speak with a human, you can reach our team at hello@tuxedoai.com. What specific information are you looking for?";
  }
  
  return "That's a great question! I can help you with information about our AI solutions, pricing, case studies, and demo scheduling. For more detailed or technical questions, I'd recommend speaking with our team directly at hello@tuxedoai.com. Is there something specific about our AI services I can help with?";
}

function generateSessionId() {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

console.log('WebSocket server ready on ws://localhost:3001/chat');