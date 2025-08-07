import { NextRequest, NextResponse } from 'next/server';
import { getHumanEscalationResponse } from '@/lib/intentRecognition';

export async function POST(request: NextRequest) {
  try {
    const { sessionId, reason, userMessage } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Log escalation for analytics
    console.log(`Human escalation requested for session ${sessionId}:`, {
      reason,
      userMessage,
      timestamp: new Date().toISOString()
    });

    // Generate escalation response with enhanced routing
    const escalationResponse = getHumanEscalationResponse(reason);
    const escalationId = `escalation_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

    // Enhanced contact options based on escalation reason
    const contactOptions = {
      email: 'hello@tuxedoai.com',
      phone: null, // Add phone number if available
      schedulingUrl: 'mailto:hello@tuxedoai.com?subject=Schedule%20Consultation&body=I%27d%20like%20to%20schedule%20a%20consultation%20to%20discuss%20Tuxedo%20AI%20solutions.',
      technicalDemo: 'mailto:hello@tuxedoai.com?subject=Technical%20Demo%20Request&body=I%27d%20like%20to%20schedule%20a%20technical%20demo%20with%20your%20solution%20architects.',
      priorityEmail: 'mailto:hello@tuxedoai.com?subject=URGENT%20-%20Priority%20Support&body=This%20is%20an%20urgent%20inquiry%20regarding%20Tuxedo%20AI%20solutions.',
      salesInquiry: 'mailto:hello@tuxedoai.com?subject=Sales%20Inquiry&body=I%27d%20like%20to%20learn%20more%20about%20Tuxedo%20AI%20solutions%20and%20pricing.',
    };

    // Determine suggested actions based on escalation reason
    let suggestedActions: string[] = ['contact_sales', 'schedule_call'];
    
    switch (reason) {
      case 'technical_question':
        suggestedActions = ['contact_technical_team', 'schedule_technical_demo'];
        break;
      case 'pricing_discussion':
        suggestedActions = ['contact_sales', 'schedule_pricing_demo'];
        break;
      case 'urgent_request':
        suggestedActions = ['priority_callback', 'emergency_support'];
        break;
      case 'complex_integration':
        suggestedActions = ['contact_technical_team', 'schedule_technical_demo'];
        break;
      case 'scheduling_request':
        suggestedActions = ['schedule_demo', 'schedule_business_consultation', 'schedule_technical_demo'];
        break;
      case 'support_request':
        suggestedActions = ['contact_support', 'priority_callback'];
        break;
      case 'business_discussion':
        suggestedActions = ['contact_sales', 'schedule_business_consultation'];
        break;
      case 'general_inquiry':
        suggestedActions = ['contact_sales', 'schedule_call', 'continue_chat'];
        break;
      default:
        suggestedActions = ['contact_sales', 'schedule_call', 'send_email'];
    }

    // In a real implementation, you might:
    // 1. Create a ticket in your support system
    // 2. Send notification to support team
    // 3. Store escalation data for follow-up
    // 4. Integrate with scheduling system
    // 5. Send automated follow-up emails

    return NextResponse.json({
      response: escalationResponse,
      sessionId,
      escalated: true,
      escalationId,
      escalationReason: reason,
      contactOptions,
      suggestedActions,
      followUpScheduled: true,
      estimatedResponseTime: reason === 'urgent_request' ? '15 minutes' : '2 hours',
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error in escalation API:', error);
    
    return NextResponse.json({
      response: "I'd be happy to connect you with our team! Please email us at hello@tuxedoai.com or mention 'URGENT' in your subject line for priority support. Our specialists are available to help with detailed questions.",
      sessionId: 'unknown',
      escalated: true,
      error: 'Escalation service temporarily unavailable',
      timestamp: new Date().toISOString(),
    });
  }
}

// Health check for escalation service
export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    service: 'human-escalation',
    timestamp: new Date().toISOString(),
    contactOptions: {
      email: 'hello@tuxedoai.com',
      responseTime: '2 hours',
      availability: '24/7 email support'
    }
  });
}