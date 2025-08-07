import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { recognizeIntent, generateIntentResponse, getFallbackResponse, getEnhancedFallbackResponse } from '@/lib/intentRecognition';
import { sanitizeInput, isBotRequest, hashSensitiveData } from '@/lib/security';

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

// Session storage for conversation context (shared with WebSocket)
const sessions = new Map<string, { 
  messages: Array<{ role: string; content: string }>;
  lastActivity: number;
}>();

// Clean up old sessions periodically
setInterval(() => {
  const now = Date.now();
  const oneHour = 3600000; // 1 hour in milliseconds
  
  for (const [sessionId, session] of sessions.entries()) {
    if (now - session.lastActivity > oneHour) {
      sessions.delete(sessionId);
    }
  }
}, 300000); // Clean up every 5 minutes

export async function POST(request: NextRequest) {
  try {
    // Security checks
    const userAgent = request.headers.get('user-agent') || '';
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    
    // Check if request is from a bot
    if (isBotRequest(userAgent)) {
      console.warn(`Bot chat request detected from ${hashSensitiveData(ip)}: ${userAgent}`);
      return NextResponse.json(
        { error: 'Automated requests are not allowed' },
        { status: 403 }
      );
    }
    
    const { message, sessionId: providedSessionId } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required and must be a string' },
        { status: 400 }
      );
    }

    // Sanitize user input
    const sanitizedMessage = sanitizeInput(message);
    if (sanitizedMessage.length === 0) {
      return NextResponse.json(
        { error: 'Invalid message content' },
        { status: 400 }
      );
    }

    const sessionId = providedSessionId || generateSessionId();
    
    // Get or create session
    let session = sessions.get(sessionId);
    if (!session) {
      session = { messages: [], lastActivity: Date.now() };
      sessions.set(sessionId, session);
    }

    // Update last activity
    session.lastActivity = Date.now();

    // Add sanitized user message to session
    session.messages.push({ role: 'user', content: sanitizedMessage });

    // Try intent recognition first
    const intentMatch = recognizeIntent(sanitizedMessage, {
      previousMessages: session.messages,
      sessionData: { sessionId }
    });

    let response: string;
    let intent: string | undefined;
    let suggestedActions: string[] = [];
    let escalationReason: string | undefined;

    if (intentMatch && intentMatch.confidence > 0.6) {
      // Use intent-based response
      response = generateIntentResponse(intentMatch, {
        previousMessages: session.messages,
        sessionData: { sessionId }
      });
      intent = intentMatch.intent.name;
      suggestedActions = intentMatch.intent.actions || [];
      console.log(`Intent recognized: ${intent} (confidence: ${intentMatch.confidence})`);
    } else if (!process.env.OPENAI_API_KEY) {
      // Use enhanced fallback response if no OpenAI key
      console.warn('OpenAI API key not configured, using enhanced fallback response');
      const fallbackResult = getEnhancedFallbackResponse(sanitizedMessage, {
        previousMessages: session.messages,
        sessionData: { sessionId }
      });
      response = fallbackResult.response;
      suggestedActions = fallbackResult.suggestedActions;
      escalationReason = fallbackResult.escalationReason;
    } else {
      // Use OpenAI for complex queries
      try {
        const openai = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        });

        // Prepare conversation context (last 10 messages to avoid token limits)
        const conversationMessages = [
          { role: 'system', content: SYSTEM_PROMPT },
          ...session.messages.slice(-10)
        ];

        // Generate response using OpenAI
        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: conversationMessages as any,
          max_tokens: 300,
          temperature: 0.7,
        });

        response = completion.choices[0]?.message?.content || getFallbackResponse(sanitizedMessage, {
          previousMessages: session.messages,
          sessionData: { sessionId }
        });
        
        // Try to extract actions from OpenAI response
        suggestedActions = extractActionsFromResponse(response);
      } catch (openaiError) {
        console.error('OpenAI API error:', openaiError);
        const fallbackResult = getEnhancedFallbackResponse(sanitizedMessage, {
          previousMessages: session.messages,
          sessionData: { sessionId }
        });
        response = fallbackResult.response;
        suggestedActions = fallbackResult.suggestedActions;
        escalationReason = fallbackResult.escalationReason;
      }
    }
    
    // Add assistant response to session
    session.messages.push({ role: 'assistant', content: response });

    return NextResponse.json({
      response,
      sessionId,
      intent,
      actions: suggestedActions,
      escalationReason,
      conversationHistory: session.messages.slice(-20), // Return last 20 messages
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error in chat API:', error);
    
    // Return fallback response on error
    try {
      const { message, sessionId: providedSessionId } = await request.json();
      const sessionId = providedSessionId || generateSessionId();
      const fallbackResponse = getFallbackResponse(message || '', {
        previousMessages: [],
        sessionData: { sessionId }
      });
      
      return NextResponse.json({
        response: fallbackResponse,
        sessionId,
        error: 'Service temporarily unavailable',
        timestamp: new Date().toISOString(),
      });
    } catch {
      return NextResponse.json({
        response: getFallbackResponse('', {
          previousMessages: [],
          sessionData: { sessionId: generateSessionId() }
        }),
        sessionId: generateSessionId(),
        error: 'Service temporarily unavailable',
        timestamp: new Date().toISOString(),
      });
    }
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    openaiConfigured: !!process.env.OPENAI_API_KEY,
    activeSessions: sessions.size,
  });
}



// Generate a simple session ID
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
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