import { NextRequest, NextResponse } from 'next/server';
import { WebSocketServer } from 'ws';
import OpenAI from 'openai';
import { recognizeIntent, generateIntentResponse, getFallbackResponse, getEnhancedFallbackResponse } from '@/lib/intentRecognition';
import { sanitizeInput, isBotRequest, hashSensitiveData } from '@/lib/security';

// Global WebSocket server instance
let wss: WebSocketServer | null = null;
let openai: OpenAI | null = null;

// System prompt for Tuxedo AI assistant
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

// Session storage for conversation context
const sessions = new Map<string, { messages: Array<{ role: string; content: string }> }>();

// Initialize WebSocket server if not already created
function initializeWebSocketServer() {
  if (wss) return wss;

  try {
    wss = new WebSocketServer({ 
      port: 3001,
      path: '/chat',
      perMessageDeflate: false, // Disable compression to avoid buffer utility issues
      skipUTF8Validation: false
    });

    // Initialize OpenAI client
    if (process.env.OPENAI_API_KEY) {
      openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }

    console.log('WebSocket server initialized on port 3001');

    wss.on('connection', (ws, request) => {
      const url = new URL(request.url || '', `http://${request.headers.host}`);
      const sessionId = url.searchParams.get('sessionId') || generateSessionId();
      const userAgent = request.headers['user-agent'] || '';
      const ip = request.socket.remoteAddress || 'unknown';
      
      // Security check for bot requests
      if (isBotRequest(userAgent)) {
        console.warn(`Bot WebSocket connection attempt from ${hashSensitiveData(ip)}: ${userAgent}`);
        ws.close(1008, 'Automated connections not allowed');
        return;
      }
      
      console.log(`WebSocket connected: ${sessionId}`);
      
      // Initialize session if not exists
      if (!sessions.has(sessionId)) {
        sessions.set(sessionId, { messages: [] });
      }
      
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
          console.log(`Received message from ${sessionId}:`, message);
          
          if (message.type === 'chat_message') {
            // Sanitize message content
            const sanitizedContent = sanitizeInput(message.content || '');
            if (sanitizedContent.length === 0) {
              ws.send(JSON.stringify({
                type: 'error',
                content: 'Invalid message content',
                sessionId,
                timestamp: new Date().toISOString()
              }));
              return;
            }
            
            // Send typing indicator
            ws.send(JSON.stringify({
              type: 'typing',
              sessionId,
              timestamp: new Date().toISOString()
            }));

            const responseData = await generateChatResponse(sanitizedContent, sessionId);
            
            // Send response
            ws.send(JSON.stringify({
              type: 'chat_response',
              content: responseData.response,
              timestamp: new Date().toISOString(),
              sessionId,
              intent: responseData.intent,
              actions: responseData.actions || [],
              escalationReason: responseData.escalationReason
            }));
          } else if (message.type === 'ping') {
            // Handle ping for connection health check
            ws.send(JSON.stringify({
              type: 'pong',
              sessionId,
              timestamp: new Date().toISOString()
            }));
          } else {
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
        // Clean up old sessions after 1 hour
        setTimeout(() => {
          sessions.delete(sessionId);
        }, 3600000);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });

    wss.on('error', (error) => {
      console.error('WebSocket server error:', error);
    });

    return wss;
  } catch (error) {
    console.error('Failed to initialize WebSocket server:', error);
    return null;
  }
}

async function generateChatResponse(message: string, sessionId: string): Promise<{
  response: string;
  intent?: string;
  actions?: string[];
  escalationReason?: string;
}> {
  try {
    const session = sessions.get(sessionId);
    if (!session) {
      const fallbackResult = getEnhancedFallbackResponse(message, {
        previousMessages: [],
        sessionData: { sessionId }
      });
      return {
        response: fallbackResult.response,
        actions: fallbackResult.suggestedActions,
        escalationReason: fallbackResult.escalationReason
      };
    }

    // Add user message to session
    session.messages.push({ role: 'user', content: message });

    // Try intent recognition first
    const intentMatch = recognizeIntent(message, {
      previousMessages: session.messages,
      sessionData: { sessionId }
    });

    let response: string;
    let intent: string | undefined;
    let actions: string[] = [];
    let escalationReason: string | undefined;

    if (intentMatch && intentMatch.confidence > 0.6) {
      // Use intent-based response
      response = generateIntentResponse(intentMatch, {
        previousMessages: session.messages,
        sessionData: { sessionId }
      });
      intent = intentMatch.intent.name;
      actions = intentMatch.intent.actions || [];
      console.log(`WebSocket Intent recognized: ${intent} (confidence: ${intentMatch.confidence})`);
    } else if (!openai || !process.env.OPENAI_API_KEY) {
      // Use enhanced fallback response if no OpenAI key
      console.warn('OpenAI API key not configured, using enhanced fallback response');
      const fallbackResult = getEnhancedFallbackResponse(message, {
        previousMessages: session.messages,
        sessionData: { sessionId }
      });
      response = fallbackResult.response;
      actions = fallbackResult.suggestedActions;
      escalationReason = fallbackResult.escalationReason;
    } else {
      // Use OpenAI for complex queries
      try {
        // Prepare conversation context (last 10 messages to avoid token limits)
        const conversationMessages = [
          { role: 'system', content: SYSTEM_PROMPT },
          ...session.messages.slice(-10)
        ];

        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: conversationMessages as any,
          max_tokens: 300,
          temperature: 0.7,
        });

        response = completion.choices[0]?.message?.content || getFallbackResponse(message, {
          previousMessages: session.messages,
          sessionData: { sessionId }
        });
        
        // Extract actions from OpenAI response
        actions = extractActionsFromResponse(response);
      } catch (openaiError) {
        console.error('OpenAI API error:', openaiError);
        const fallbackResult = getEnhancedFallbackResponse(message, {
          previousMessages: session.messages,
          sessionData: { sessionId }
        });
        response = fallbackResult.response;
        actions = fallbackResult.suggestedActions;
        escalationReason = fallbackResult.escalationReason;
      }
    }
    
    // Add assistant response to session
    session.messages.push({ role: 'assistant', content: response });

    return {
      response,
      intent,
      actions,
      escalationReason
    };
    
  } catch (error) {
    console.error('WebSocket chat error:', error);
    const fallbackResult = getEnhancedFallbackResponse(message, {
      previousMessages: [],
      sessionData: { sessionId }
    });
    return {
      response: fallbackResult.response,
      actions: fallbackResult.suggestedActions,
      escalationReason: fallbackResult.escalationReason
    };
  }
}

// Extract suggested actions from OpenAI response
function extractActionsFromResponse(response: string): string[] {
  const actions: string[] = [];
  const lowerResponse = response.toLowerCase();
  
  // Look for common action indicators in the response
  if (lowerResponse.includes('demo') || lowerResponse.includes('demonstration')) {
    actions.push('schedule_demo');
  }
  if (lowerResponse.includes('contact') || lowerResponse.includes('email') || lowerResponse.includes('sales')) {
    actions.push('contact_sales');
  }
  if (lowerResponse.includes('case study') || lowerResponse.includes('example')) {
    actions.push('show_case_study');
  }
  if (lowerResponse.includes('pricing') || lowerResponse.includes('cost')) {
    actions.push('show_pricing');
  }
  if (lowerResponse.includes('technical') || lowerResponse.includes('implementation')) {
    actions.push('contact_technical_team');
  }
  if (lowerResponse.includes('human') || lowerResponse.includes('specialist')) {
    actions.push('escalate_human');
  }
  
  return actions;
}



export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get('sessionId') || generateSessionId();

  // Initialize WebSocket server
  const server = initializeWebSocketServer();
  
  if (!server) {
    return NextResponse.json({
      error: 'WebSocket server initialization failed',
      sessionId,
      status: 'error'
    }, { status: 500 });
  }

  // Return connection info for client to connect to WebSocket server
  return NextResponse.json({
    message: 'WebSocket endpoint ready',
    sessionId,
    wsUrl: `ws://localhost:3001/chat?sessionId=${sessionId}`,
    status: 'ready'
  });
}

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}