/**
 * Intent Recognition System for Tuxedo AI Chatbot
 * Handles predefined intents and provides structured responses
 */

export interface Intent {
  name: string;
  keywords: string[];
  patterns: RegExp[];
  confidence: number;
  response: string | ((context?: any) => string);
  actions?: string[];
}

export interface IntentMatch {
  intent: Intent;
  confidence: number;
  extractedData?: Record<string, any>;
  matchDetails?: {
    keywordMatches: number;
    patternMatches: number;
    contextBoost: number;
    exactPhraseBonus: number;
  };
}

export interface IntentContext {
  previousMessages?: Array<{ role: string; content: string }>;
  sessionData?: Record<string, any>;
  userProfile?: Record<string, any>;
}

// Predefined intents for Tuxedo AI
export const PREDEFINED_INTENTS: Intent[] = [
  // Service Information Intents
  {
    name: 'service_info_general',
    keywords: ['service', 'solution', 'ai', 'what do you do', 'offerings', 'capabilities'],
    patterns: [
      /what (services|solutions|ai solutions) do you (offer|provide|have)/i,
      /tell me about your (services|solutions|ai)/i,
      /what can (you|tuxedo) do/i,
      /what are your capabilities/i
    ],
    confidence: 0.8,
    response: "We specialize in six core AI solutions that transform businesses:\n\n• **AI-Powered Credit Scoring** - Reduce default rates and improve loan approvals\n• **Intelligent Upselling & Cross-selling** - Increase revenue through personalized recommendations\n• **Predictive Churn Prevention** - Identify at-risk customers before they leave\n• **Advanced Fraud Detection** - Real-time fraud prevention with high accuracy\n• **Dynamic Pricing Optimization** - AI-driven pricing strategies\n• **Customer Lifetime Value Prediction** - Optimize marketing spend and acquisition\n\nWhich solution interests you most? I can provide more details about any of these areas.",
    actions: ['show_solutions']
  },
  {
    name: 'service_credit_scoring',
    keywords: ['credit', 'scoring', 'loan', 'default', 'approval', 'lending', 'risk assessment'],
    patterns: [
      /credit scor(ing|e)/i,
      /loan (approval|default)/i,
      /risk assessment/i,
      /lending/i
    ],
    confidence: 0.9,
    response: "Our **AI-Powered Credit Scoring** solution helps financial institutions make smarter lending decisions:\n\n**Key Benefits:**\n• Reduce loan default rates by up to 35%\n• Improve approval accuracy for qualified borrowers\n• Process applications 10x faster than traditional methods\n• Incorporate alternative data sources for better risk assessment\n\n**Perfect for:** Banks, credit unions, fintech companies, and alternative lenders\n\nWe have a case study showing how a fintech company reduced defaults by 35% while increasing approvals by 22%. Would you like to learn more or schedule a demo?",
    actions: ['schedule_demo', 'show_case_study']
  },
  {
    name: 'service_upselling',
    keywords: ['upsell', 'cross-sell', 'revenue', 'recommendations', 'personalization'],
    patterns: [
      /(upsell|cross.sell)/i,
      /increase revenue/i,
      /personalized recommendations/i,
      /product recommendations/i
    ],
    confidence: 0.9,
    response: "Our **Intelligent Upselling & Cross-selling** solution drives revenue growth through AI-powered personalization:\n\n**Key Benefits:**\n• Increase revenue by 20-40% through targeted recommendations\n• Improve customer satisfaction with relevant suggestions\n• Real-time personalization across all touchpoints\n• Advanced behavioral analysis and predictive modeling\n\n**Perfect for:** E-commerce platforms, SaaS companies, and retail businesses\n\nOne of our e-commerce clients saw a 28% revenue increase within 3 months. Would you like to see the full case study or discuss how this could work for your business?",
    actions: ['schedule_demo', 'show_case_study']
  },
  {
    name: 'service_churn_prediction',
    keywords: ['churn', 'retention', 'customer loss', 'at-risk', 'leaving'],
    patterns: [
      /churn (prediction|prevention)/i,
      /customer retention/i,
      /customers leaving/i,
      /at.risk customers/i
    ],
    confidence: 0.9,
    response: "Our **Predictive Churn Prevention** solution helps you keep valuable customers:\n\n**Key Benefits:**\n• Identify at-risk customers 60-90 days before they churn\n• Reduce customer churn by 25-45%\n• Automated intervention campaigns\n• ROI tracking and optimization\n\n**Perfect for:** SaaS companies, subscription services, telecom, and financial services\n\nWe helped a SaaS company reduce churn by 40% and increase customer lifetime value by $2.3M annually. Ready to see how we can help your business?",
    actions: ['schedule_demo', 'show_case_study']
  },
  {
    name: 'service_fraud_detection',
    keywords: ['fraud', 'detection', 'security', 'prevention', 'suspicious'],
    patterns: [
      /fraud (detection|prevention)/i,
      /security/i,
      /suspicious (activity|transactions)/i,
      /prevent fraud/i
    ],
    confidence: 0.9,
    response: "Our **Advanced Fraud Detection** solution provides real-time protection:\n\n**Key Benefits:**\n• 99.7% accuracy in fraud detection\n• Real-time transaction monitoring\n• Reduce false positives by 60%\n• Machine learning adapts to new fraud patterns\n\n**Perfect for:** Financial institutions, e-commerce platforms, payment processors, and fintech companies\n\nOur fraud detection system processes over 10M transactions daily with sub-second response times. Would you like to learn more about implementation or see a demo?",
    actions: ['schedule_demo', 'show_case_study']
  },

  // Pricing Intents
  {
    name: 'pricing_general',
    keywords: ['price', 'pricing', 'cost', 'how much', 'expensive', 'budget', 'fee'],
    patterns: [
      /how much (does it cost|is it)/i,
      /what('s| is) (the|your) pric(e|ing)/i,
      /cost/i,
      /budget/i,
      /expensive/i
    ],
    confidence: 0.8,
    response: "Our AI solutions are priced based on your specific needs and scale. We offer flexible pricing models:\n\n**Pricing Options:**\n• **Per-transaction** - Pay only for what you use\n• **Monthly subscriptions** - Predictable costs with volume discounts\n• **Enterprise packages** - Custom solutions with dedicated support\n\n**Factors affecting pricing:**\n• Transaction volume\n• Data complexity\n• Integration requirements\n• Support level needed\n\nPricing typically starts at $2,000/month for small implementations and scales with your business. Would you like to schedule a demo to discuss pricing specific to your use case?",
    actions: ['schedule_demo', 'contact_sales']
  },
  {
    name: 'pricing_comparison',
    keywords: ['compare', 'competition', 'alternatives', 'vs', 'versus', 'cheaper'],
    patterns: [
      /compar(e|ed to|ison)/i,
      /vs|versus/i,
      /alternatives/i,
      /cheaper/i,
      /competition/i
    ],
    confidence: 0.7,
    response: "Great question! Here's how Tuxedo AI compares to alternatives:\n\n**Our Advantages:**\n• 35% better accuracy than traditional models\n• 10x faster implementation (2-4 weeks vs 6+ months)\n• No upfront licensing fees - pay as you scale\n• White-glove support and ongoing optimization\n• Industry-specific models pre-trained for your sector\n\n**ROI:** Most clients see 300-500% ROI within the first year\n\nWould you like to schedule a demo where we can show you specific comparisons relevant to your industry and use case?",
    actions: ['schedule_demo', 'show_case_study']
  },

  // Case Study Intents
  {
    name: 'case_studies_general',
    keywords: ['case study', 'example', 'success story', 'results', 'proof', 'testimonial'],
    patterns: [
      /case stud(y|ies)/i,
      /success stor(y|ies)/i,
      /examples/i,
      /results/i,
      /proof/i,
      /testimonials/i
    ],
    confidence: 0.8,
    response: "We have several impressive success stories across different industries:\n\n**Featured Case Studies:**\n\n🏦 **Fintech Company** - Credit Scoring\n• 35% reduction in loan defaults\n• 22% increase in qualified approvals\n• $4.2M annual savings\n\n🛒 **E-commerce Platform** - Upselling\n• 28% revenue increase\n• 45% improvement in conversion rates\n• $2.8M additional revenue in 6 months\n\n📱 **SaaS Company** - Churn Prevention\n• 40% reduction in customer churn\n• $2.3M increase in customer lifetime value\n• 85% accuracy in churn prediction\n\nWhich industry or use case is most relevant to your business? I can share more detailed results.",
    actions: ['show_detailed_case_study', 'schedule_demo']
  },
  {
    name: 'case_studies_industry',
    keywords: ['fintech', 'ecommerce', 'saas', 'banking', 'retail', 'finance'],
    patterns: [
      /(fintech|financial technology)/i,
      /(ecommerce|e.commerce)/i,
      /saas/i,
      /banking/i,
      /retail/i,
      /finance/i
    ],
    confidence: 0.7,
    response: (context) => {
      const message = context?.message?.toLowerCase() || '';
      
      if (message.includes('fintech') || message.includes('banking') || message.includes('finance')) {
        return "**Fintech & Banking Success Stories:**\n\n🏦 **Regional Bank** - Credit Scoring\n• Reduced loan processing time from 5 days to 2 hours\n• 35% decrease in default rates\n• 18% increase in loan approvals\n• $4.2M annual cost savings\n\n💳 **Digital Lending Platform** - Fraud Detection\n• 99.8% fraud detection accuracy\n• 65% reduction in false positives\n• $1.8M prevented fraud losses annually\n\nWould you like to see the detailed case study or discuss how we can help your financial institution?";
      }
      
      if (message.includes('ecommerce') || message.includes('retail')) {
        return "**E-commerce & Retail Success Stories:**\n\n🛒 **Fashion E-commerce** - Upselling\n• 28% increase in average order value\n• 45% improvement in product recommendation CTR\n• $2.8M additional revenue in 6 months\n\n👟 **Sporting Goods Retailer** - Dynamic Pricing\n• 15% margin improvement\n• 23% increase in competitive win rate\n• Real-time price optimization across 50K+ products\n\nInterested in learning more about e-commerce AI solutions?";
      }
      
      if (message.includes('saas')) {
        return "**SaaS Success Stories:**\n\n📱 **Project Management SaaS** - Churn Prevention\n• 40% reduction in customer churn\n• $2.3M increase in annual recurring revenue\n• 85% accuracy in predicting at-risk accounts\n\n💼 **CRM Platform** - Customer Lifetime Value\n• 32% improvement in customer segmentation\n• 25% increase in upselling success rate\n• Optimized marketing spend with 4.2x ROI\n\nWould you like to explore how we can help reduce churn for your SaaS business?";
      }
      
      return "I can share case studies from various industries including fintech, e-commerce, SaaS, banking, and retail. Which industry is most relevant to your business?";
    },
    actions: ['show_detailed_case_study', 'schedule_demo']
  },

  // Demo Scheduling Intents
  {
    name: 'demo_request',
    keywords: ['demo', 'demonstration', 'schedule', 'meeting', 'call', 'presentation'],
    patterns: [
      /schedule (a )?demo/i,
      /book (a )?demo/i,
      /see (a )?demo/i,
      /demonstration/i,
      /schedule (a )?(meeting|call)/i,
      /book (a )?(meeting|call)/i
    ],
    confidence: 0.9,
    response: "I'd be happy to help you schedule a demo! Our demos are personalized to your specific use case and typically include:\n\n**What you'll see:**\n• Live demonstration of our AI solutions\n• Custom scenarios based on your data and industry\n• ROI projections and implementation timeline\n• Q&A with our technical experts\n\n**Demo options:**\n• 30-minute overview demo\n• 60-minute deep-dive technical demo\n• Custom workshop for your team\n\n**Next steps:**\n1. **Quick scheduling:** Email our team at hello@tuxedoai.com\n2. **Instant booking:** I can connect you with our calendar system\n3. **Talk to sales:** Speak with a specialist right now\n\nWhich option works best for you?",
    actions: ['schedule_demo', 'contact_sales', 'escalate_human']
  },
  {
    name: 'demo_technical',
    keywords: ['technical demo', 'deep dive', 'implementation', 'integration', 'api'],
    patterns: [
      /technical demo/i,
      /deep dive/i,
      /implementation/i,
      /integration/i,
      /api/i,
      /technical details/i
    ],
    confidence: 0.8,
    response: "Perfect! Our technical demos dive deep into implementation details:\n\n**Technical Demo Includes:**\n• API documentation and integration examples\n• Data requirements and preprocessing\n• Model architecture and performance metrics\n• Security and compliance features\n• Deployment options (cloud, on-premise, hybrid)\n• Monitoring and maintenance procedures\n\n**Duration:** 60-90 minutes with our technical team\n**Format:** Screen sharing with live code examples\n**Attendees:** Your technical team + our solution architects\n\nWould you like me to connect you directly with our technical team to schedule this? They can also provide a sandbox environment for testing.",
    actions: ['contact_technical_team', 'schedule_demo', 'escalate_human']
  },

  // Support and Help Intents
  {
    name: 'help_general',
    keywords: ['help', 'support', 'assistance', 'question', 'confused'],
    patterns: [
      /help/i,
      /support/i,
      /assistance/i,
      /i('m| am) (confused|lost)/i,
      /don('t| do not) understand/i
    ],
    confidence: 0.6,
    response: "I'm here to help! I can assist you with:\n\n**Information I can provide:**\n• Detailed explanations of our AI solutions\n• Pricing and implementation timelines\n• Case studies and success stories\n• Demo scheduling and next steps\n\n**For specialized help:**\n• Technical questions → Our solution architects\n• Pricing discussions → Sales team\n• Partnership inquiries → Business development\n• Support issues → Customer success team\n\n**Contact options:**\n• Email: hello@tuxedoai.com\n• Schedule a call with our team\n• Continue chatting with me for general questions\n\nWhat specific information are you looking for?",
    actions: ['continue_chat', 'contact_sales', 'escalate_human']
  },

  // Greeting Intents
  {
    name: 'greeting',
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'greetings'],
    patterns: [
      /^(hello|hi|hey|good (morning|afternoon|evening)|greetings)/i
    ],
    confidence: 0.9,
    response: "Hello! Great to meet you. I'm Tuxedo, your AI assistant for Tuxedo AI Consultant. 👋\n\nI'm here to help you discover how our AI solutions can transform your business. We specialize in:\n\n• Credit Scoring & Risk Assessment\n• Intelligent Upselling & Cross-selling\n• Churn Prediction & Prevention\n• Fraud Detection & Security\n• Dynamic Pricing Optimization\n• Customer Lifetime Value Prediction\n\n**How can I help you today?**\n• Learn about our solutions\n• See pricing information\n• Review case studies\n• Schedule a demo\n\nWhat interests you most?",
    actions: ['show_solutions', 'show_pricing', 'schedule_demo']
  },

  // Human Escalation Intent
  {
    name: 'human_escalation',
    keywords: ['human', 'person', 'agent', 'representative', 'speak to someone', 'talk to human', 'real person'],
    patterns: [
      /speak (to|with) (a )?(human|person|someone|agent|representative)/i,
      /talk to (a )?(human|person|someone|agent|representative)/i,
      /connect me (to|with) (a )?(human|person|someone)/i,
      /i want to speak (to|with) (a )?(human|person)/i,
      /can i talk to (a )?(human|person)/i,
      /transfer me to (a )?(human|person)/i
    ],
    confidence: 0.9,
    response: "I understand you'd like to speak with a human specialist. I'll be happy to connect you with the right person who can provide personalized assistance.\n\n**I can connect you with:**\n• **Sales team** - For pricing, demos, and business discussions\n• **Technical team** - For implementation and integration questions\n• **Support team** - For account and service assistance\n• **Business consultants** - For strategic AI planning\n\n**Contact options:**\n• Email: hello@tuxedoai.com (response within 2 hours)\n• Schedule a call with calendar integration\n• Priority callback for urgent needs\n\nWhat type of specialist would be most helpful for your needs?",
    actions: ['escalate_human', 'contact_sales', 'contact_technical_team', 'schedule_call']
  },

  // Goodbye Intent
  {
    name: 'goodbye',
    keywords: ['bye', 'goodbye', 'see you', 'thanks', 'thank you', 'that\'s all'],
    patterns: [
      /^(bye|goodbye|see you|thanks|thank you)/i,
      /that('s| is) all/i,
      /i('m| am) done/i,
      /no more questions/i
    ],
    confidence: 0.8,
    response: "Thank you for chatting with me! It was great helping you learn about Tuxedo AI's solutions.\n\n**Before you go:**\n• Save our contact: hello@tuxedoai.com\n• Check out our case studies on the website\n• Follow up anytime with questions\n\n**Quick reminder:** We're here whenever you need us for:\n• Detailed demos and consultations\n• Custom pricing and implementation plans\n• Technical support and integration help\n\nHave a great day, and I look forward to helping transform your business with AI! 🚀",
    actions: ['contact_sales', 'show_case_study', 'schedule_demo']
  },

  // Clarification Intent
  {
    name: 'clarification',
    keywords: ['what do you mean', 'explain', 'clarify', 'don\'t understand', 'confused', 'unclear'],
    patterns: [
      /what do you mean/i,
      /can you explain/i,
      /i don('t| do not) understand/i,
      /i('m| am) confused/i,
      /that('s| is) unclear/i,
      /clarify/i,
      /what does that mean/i
    ],
    confidence: 0.7,
    response: "I'd be happy to clarify! Let me break that down for you in simpler terms.\n\n**What would help most?**\n• **Specific examples** - Real-world use cases from our clients\n• **Simple explanations** - Technical concepts in plain language\n• **Visual demos** - See our solutions in action\n• **Direct conversation** - Speak with a specialist who can explain in detail\n\n**I can also:**\n• Provide more detailed information about any specific solution\n• Share case studies that show real results\n• Connect you with our team for a personalized explanation\n\nWhat specific part would you like me to explain more clearly?",
    actions: ['show_case_study', 'schedule_demo', 'escalate_human', 'show_solutions']
  },

  // Competitor Comparison Intent
  {
    name: 'competitor_comparison',
    keywords: ['competitor', 'alternative', 'vs', 'versus', 'compare', 'comparison', 'other options', 'different from'],
    patterns: [
      /how (are you|is this) different from/i,
      /compar(e|ed to|ison with)/i,
      /vs|versus/i,
      /what makes you (different|better)/i,
      /other (options|alternatives|competitors)/i,
      /why (choose|pick) you/i
    ],
    confidence: 0.8,
    response: "Great question! Here's what sets Tuxedo AI apart from other AI solution providers:\n\n**Our Competitive Advantages:**\n• **35% better accuracy** than traditional models\n• **10x faster implementation** (2-4 weeks vs 6+ months)\n• **No upfront licensing fees** - pay as you scale\n• **Industry-specific models** pre-trained for your sector\n• **White-glove support** with ongoing optimization\n\n**Proven Results:**\n• 300-500% ROI within the first year\n• 99.7% uptime with enterprise-grade security\n• 24/7 support with dedicated account managers\n\n**What our clients say:**\n\"Tuxedo AI delivered results in weeks, not months, and their support is unmatched.\"\n\nWould you like to see a detailed comparison for your specific industry or use case?",
    actions: ['schedule_demo', 'show_case_study', 'contact_sales', 'show_detailed_comparison']
  }
];

/**
 * Recognize intent from user message with enhanced confidence scoring
 */
export function recognizeIntent(message: string, context?: IntentContext): IntentMatch | null {
  const lowerMessage = message.toLowerCase();
  const messageWords = lowerMessage.split(/\s+/);
  let bestMatch: IntentMatch | null = null;
  let highestConfidence = 0;

  for (const intent of PREDEFINED_INTENTS) {
    let confidence = 0;
    const matchDetails = {
      keywordMatches: 0,
      patternMatches: 0,
      contextBoost: 0,
      exactPhraseBonus: 0
    };

    // Enhanced keyword matching with word boundaries
    const keywordMatches = intent.keywords.filter(keyword => {
      const keywordLower = keyword.toLowerCase();
      // Check for exact phrase match (higher weight)
      if (lowerMessage.includes(keywordLower)) {
        // Bonus for exact phrase boundaries
        const regex = new RegExp(`\\b${keywordLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
        if (regex.test(lowerMessage)) {
          matchDetails.exactPhraseBonus += 0.1;
        }
        return true;
      }
      return false;
    }).length;
    
    matchDetails.keywordMatches = keywordMatches;
    
    if (keywordMatches > 0) {
      // Improved keyword scoring with diminishing returns
      const keywordScore = Math.min(keywordMatches / intent.keywords.length, 0.8);
      confidence += keywordScore * 0.6;
    }

    // Enhanced pattern matching
    for (const pattern of intent.patterns) {
      if (pattern.test(message)) {
        confidence += 0.4;
        matchDetails.patternMatches += 1;
        break; // Only count first pattern match to avoid over-weighting
      }
    }

    // Apply intent base confidence
    confidence *= intent.confidence;

    // Enhanced context-based confidence boost
    if (context?.previousMessages && context.previousMessages.length > 0) {
      const recentMessages = context.previousMessages.slice(-5); // Look at more history
      const recentText = recentMessages.map(m => m.content).join(' ').toLowerCase();
      
      // Boost confidence if related topics were discussed recently
      const relatedKeywords = intent.keywords.filter(keyword => 
        recentText.includes(keyword.toLowerCase())
      );
      
      if (relatedKeywords.length > 0) {
        const contextBoost = Math.min(relatedKeywords.length * 0.05, 0.15);
        confidence += contextBoost;
        matchDetails.contextBoost = contextBoost;
      }

      // Check for follow-up patterns (user asking for more details)
      const followUpPatterns = [
        /tell me more/i,
        /more (details|information|info)/i,
        /can you explain/i,
        /what about/i,
        /how about/i
      ];
      
      if (followUpPatterns.some(pattern => pattern.test(message))) {
        confidence += 0.1;
      }
    }

    // Add exact phrase bonus
    confidence += matchDetails.exactPhraseBonus;

    // Message length penalty for very short messages (less reliable)
    if (messageWords.length <= 2 && confidence < 0.8) {
      confidence *= 0.8;
    }

    // Confidence threshold with intent-specific adjustments
    const minConfidence = intent.name === 'greeting' ? 0.7 : 0.3;
    
    if (confidence > highestConfidence && confidence > minConfidence) {
      highestConfidence = confidence;
      bestMatch = {
        intent,
        confidence,
        extractedData: extractDataFromMessage(message, intent),
        matchDetails // For debugging and analytics
      };
    }
  }

  return bestMatch;
}

/**
 * Extract relevant data from message based on intent
 */
function extractDataFromMessage(message: string, intent: Intent): Record<string, any> {
  const data: Record<string, any> = {};
  
  // Extract email addresses
  const emailMatch = message.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
  if (emailMatch) {
    data.email = emailMatch[0];
  }
  
  // Extract phone numbers
  const phoneMatch = message.match(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/);
  if (phoneMatch) {
    data.phone = phoneMatch[0];
  }
  
  // Extract company names (basic heuristic)
  const companyPatterns = [
    /at ([A-Z][a-zA-Z\s&]+)/,
    /from ([A-Z][a-zA-Z\s&]+)/,
    /work for ([A-Z][a-zA-Z\s&]+)/
  ];
  
  for (const pattern of companyPatterns) {
    const match = message.match(pattern);
    if (match) {
      data.company = match[1].trim();
      break;
    }
  }
  
  // Extract industry mentions
  const industries = ['fintech', 'banking', 'ecommerce', 'retail', 'saas', 'finance', 'healthcare', 'insurance'];
  const mentionedIndustries = industries.filter(industry => 
    message.toLowerCase().includes(industry)
  );
  
  if (mentionedIndustries.length > 0) {
    data.industries = mentionedIndustries;
  }
  
  return data;
}

/**
 * Generate response based on intent match
 */
export function generateIntentResponse(intentMatch: IntentMatch, context?: IntentContext): string {
  const { intent, extractedData } = intentMatch;
  
  if (typeof intent.response === 'function') {
    return intent.response({ ...context, extractedData, message: context?.previousMessages?.slice(-1)[0]?.content });
  }
  
  return intent.response;
}

/**
 * Get fallback response for unrecognized intents
 */
export function getFallbackResponse(message: string, context?: IntentContext): string {
  // Analyze message for potential topics
  const lowerMessage = message.toLowerCase();
  
  // Check for business-related keywords that might indicate interest
  const businessKeywords = ['business', 'company', 'revenue', 'customers', 'sales', 'marketing', 'data', 'analytics'];
  const hasBusinessContext = businessKeywords.some(keyword => lowerMessage.includes(keyword));
  
  // Check for technical keywords
  const techKeywords = ['api', 'integration', 'implementation', 'technical', 'development', 'system'];
  const hasTechContext = techKeywords.some(keyword => lowerMessage.includes(keyword));
  
  // Check for urgency indicators
  const urgencyKeywords = ['urgent', 'asap', 'quickly', 'soon', 'immediately'];
  const hasUrgency = urgencyKeywords.some(keyword => lowerMessage.includes(keyword));
  
  if (hasUrgency) {
    return "I understand this is urgent! For immediate assistance, please contact our team directly at hello@tuxedoai.com or I can connect you with a human specialist right now. \n\nAlternatively, I can help you with:\n• Information about our AI solutions\n• Pricing and implementation details\n• Scheduling a priority demo\n\nWhat would be most helpful?";
  }
  
  if (hasTechContext) {
    return "That sounds like a technical question! While I can provide general information about our AI solutions, our technical team would be better equipped to help with implementation details.\n\n**Options:**\n• Schedule a technical demo with our solution architects\n• Email our technical team at hello@tuxedoai.com\n• Continue with me for general AI solution information\n\nWhat would you prefer?";
  }
  
  if (hasBusinessContext) {
    return "That's a great business question! Our AI solutions are designed to drive measurable business impact. Let me help you explore how we can address your specific needs:\n\n**I can help with:**\n• ROI projections and business case development\n• Industry-specific use cases and success stories\n• Implementation timelines and resource requirements\n• Connecting you with our business development team\n\nWhat aspect of your business are you looking to improve with AI?";
  }
  
  // Generic fallback with helpful options
  return "I want to make sure I give you the most helpful information! I specialize in discussing:\n\n**Our AI Solutions:**\n• Credit Scoring & Risk Assessment\n• Upselling & Cross-selling Optimization\n• Churn Prediction & Prevention\n• Fraud Detection & Security\n• Dynamic Pricing\n• Customer Lifetime Value\n\n**I can also help with:**\n• Pricing and implementation details\n• Case studies and success stories\n• Demo scheduling\n• Connecting you with our specialists\n\nCould you tell me more about what you're looking for, or would you like me to connect you with a human team member who can better assist you?";
}

/**
 * Get human escalation response with enhanced routing and scheduler integration
 */
export function getHumanEscalationResponse(reason?: string): string {
  const baseResponse = "I'd be happy to connect you with a human specialist who can provide more detailed assistance.\n\n";
  
  // Customize response based on escalation reason
  let specializedMessage = "";
  let recommendedAction = "";
  let estimatedResponseTime = "2 hours";
  
  switch (reason) {
    case 'technical_question':
      specializedMessage = "For technical questions, our solution architects are the best resource. ";
      recommendedAction = "I recommend scheduling a technical demo where they can show you implementation details and answer specific technical questions.";
      estimatedResponseTime = "4 hours";
      break;
    case 'pricing_discussion':
      specializedMessage = "For detailed pricing discussions, our sales team can provide customized quotes. ";
      recommendedAction = "They'll analyze your specific requirements and provide accurate pricing with volume discounts.";
      estimatedResponseTime = "2 hours";
      break;
    case 'urgent_request':
      specializedMessage = "I understand this is urgent! Our priority support team handles time-sensitive requests. ";
      recommendedAction = "Please use the priority email option below for immediate escalation.";
      estimatedResponseTime = "15 minutes";
      break;
    case 'complex_integration':
      specializedMessage = "For complex integration questions, our technical team provides specialized guidance. ";
      recommendedAction = "They can review your existing systems and provide detailed integration plans.";
      estimatedResponseTime = "4 hours";
      break;
    case 'scheduling_request':
      specializedMessage = "I'll help you get connected with our scheduling team for a personalized meeting. ";
      recommendedAction = "They'll work with your calendar to find the perfect time for a consultation.";
      estimatedResponseTime = "1 hour";
      break;
    case 'support_request':
      specializedMessage = "Our customer support team can provide detailed assistance with your questions. ";
      recommendedAction = "They have access to all our resources and can provide comprehensive help.";
      estimatedResponseTime = "2 hours";
      break;
    default:
      specializedMessage = "Our specialists can provide personalized assistance for your specific needs. ";
      recommendedAction = "They'll have full context from our conversation and can dive deeper into your requirements.";
      estimatedResponseTime = "2 hours";
  }
  
  const options = "**Contact Options:**\n" +
    "📧 **Email:** hello@tuxedoai.com (response within " + estimatedResponseTime + ")\n" +
    "📞 **Schedule a call:** [Book a 30-minute consultation](mailto:hello@tuxedoai.com?subject=Schedule%20Consultation&body=I%27d%20like%20to%20schedule%20a%20consultation%20to%20discuss%20Tuxedo%20AI%20solutions.%0A%0APreferred%20times:%0A-%20Option%201:%0A-%20Option%202:%0A-%20Option%203:%0A%0ATimezone:%0ASpecific%20topics%20to%20discuss:)\n" +
    "🎯 **Technical demo:** [Request technical demo](mailto:hello@tuxedoai.com?subject=Technical%20Demo%20Request&body=I%27d%20like%20to%20schedule%20a%20technical%20demo%20with%20your%20solution%20architects.%0A%0APreferred%20times:%0A-%20Option%201:%0A-%20Option%202:%0A-%20Option%203:%0A%0ATimezone:%0ATechnical%20areas%20of%20interest:)\n" +
    "💼 **Business consultation:** [Schedule business meeting](mailto:hello@tuxedoai.com?subject=Business%20Consultation%20Request&body=I%27d%20like%20to%20schedule%20a%20business%20consultation%20to%20discuss%20AI%20solutions.%0A%0ACompany:%0AIndustry:%0APreferred%20times:%0A-%20Option%201:%0A-%20Option%202:%0A-%20Option%203:%0A%0ATimezone:%0ABusiness%20challenges%20to%20discuss:)\n" +
    "⚡ **Priority support:** [Urgent inquiry](mailto:hello@tuxedoai.com?subject=URGENT%20-%20Priority%20Support&body=This%20is%20an%20urgent%20inquiry%20regarding%20Tuxedo%20AI%20solutions.%0A%0AUrgency%20level:%20High%0AContact%20phone:%0ABest%20time%20to%20call:%0ADescription%20of%20urgent%20need:)\n\n";
  
  const nextSteps = "**What happens next:**\n" +
    "• You'll be connected with the right specialist within " + estimatedResponseTime + "\n" +
    "• They'll have full context from our conversation\n" +
    "• You can discuss your specific needs in detail\n" +
    "• Get personalized recommendations and next steps\n" +
    "• Receive follow-up materials and documentation\n" +
    "• Calendar invites will be sent for scheduled meetings\n\n";
  
  const question = "Which contact method works best for you?";
  
  return baseResponse + specializedMessage + recommendedAction + "\n\n" + options + nextSteps + question;
}

/**
 * Enhanced fallback system with intelligent routing
 */
export function getEnhancedFallbackResponse(message: string, context?: IntentContext): {
  response: string;
  suggestedActions: string[];
  escalationReason?: string;
  confidence?: number;
} {
  const lowerMessage = message.toLowerCase();
  
  // Analyze message for routing hints
  const technicalKeywords = ['api', 'integration', 'implementation', 'technical', 'development', 'system', 'database', 'architecture', 'deployment', 'sdk', 'webhook', 'endpoint'];
  const pricingKeywords = ['price', 'cost', 'budget', 'expensive', 'cheap', 'fee', 'subscription', 'payment', 'billing', 'invoice', 'quote'];
  const urgencyKeywords = ['urgent', 'asap', 'quickly', 'soon', 'immediately', 'emergency', 'critical', 'now', 'today'];
  const businessKeywords = ['business', 'company', 'revenue', 'customers', 'sales', 'marketing', 'roi', 'profit', 'growth', 'strategy'];
  const integrationKeywords = ['integrate', 'connect', 'sync', 'import', 'export', 'webhook', 'api', 'plugin', 'extension'];
  const schedulingKeywords = ['schedule', 'book', 'appointment', 'meeting', 'call', 'demo', 'consultation', 'calendar'];
  const supportKeywords = ['help', 'support', 'problem', 'issue', 'error', 'bug', 'trouble', 'stuck'];
  
  const hasTechnical = technicalKeywords.some(keyword => lowerMessage.includes(keyword));
  const hasPricing = pricingKeywords.some(keyword => lowerMessage.includes(keyword));
  const hasUrgency = urgencyKeywords.some(keyword => lowerMessage.includes(keyword));
  const hasBusiness = businessKeywords.some(keyword => lowerMessage.includes(keyword));
  const hasIntegration = integrationKeywords.some(keyword => lowerMessage.includes(keyword));
  const hasScheduling = schedulingKeywords.some(keyword => lowerMessage.includes(keyword));
  const hasSupport = supportKeywords.some(keyword => lowerMessage.includes(keyword));
  
  // Determine best response and routing
  if (hasUrgency) {
    return {
      response: "I understand this is urgent! For immediate assistance, I can connect you with our priority support team right away.\n\n" +
        "**Immediate options:**\n" +
        "• Email with 'URGENT' in subject: hello@tuxedoai.com\n" +
        "• Priority callback: I can arrange a call within 15 minutes\n" +
        "• Emergency support: For critical business issues\n\n" +
        "While you're waiting, I can also help with:\n" +
        "• Quick answers about our solutions\n" +
        "• Pricing estimates\n" +
        "• Scheduling priority demos\n\n" +
        "What's the most urgent aspect I can help you with right now?",
      suggestedActions: ['escalate_urgent', 'priority_callback', 'emergency_support'],
      escalationReason: 'urgent_request',
      confidence: 0.9
    };
  }
  
  if (hasScheduling) {
    return {
      response: "I'd be happy to help you schedule a meeting with our team! We offer several options:\n\n" +
        "**Scheduling options:**\n" +
        "• **Quick demo** (30 minutes): Overview of our AI solutions\n" +
        "• **Technical deep-dive** (60 minutes): Implementation details with our architects\n" +
        "• **Business consultation** (45 minutes): ROI analysis and custom solutions\n" +
        "• **Priority meeting**: For urgent business needs\n\n" +
        "**Easy scheduling:**\n" +
        "• Email us at hello@tuxedoai.com with your preferred times\n" +
        "• Mention your specific interests for a tailored agenda\n" +
        "• We'll send calendar invites within 2 hours\n\n" +
        "What type of meeting would be most valuable for you?",
      suggestedActions: ['schedule_demo', 'schedule_technical_demo', 'schedule_business_consultation', 'contact_sales'],
      escalationReason: 'scheduling_request',
      confidence: 0.8
    };
  }
  
  if (hasSupport) {
    return {
      response: "I'm here to help! Let me understand what kind of support you need:\n\n" +
        "**I can help with:**\n" +
        "• General questions about our AI solutions\n" +
        "• Pricing and implementation information\n" +
        "• Case studies and success stories\n" +
        "• Demo scheduling and next steps\n\n" +
        "**For specialized support:**\n" +
        "• Technical issues → Our solution architects\n" +
        "• Account questions → Customer success team\n" +
        "• Urgent problems → Priority support line\n\n" +
        "**Contact options:**\n" +
        "• Continue chatting with me for general questions\n" +
        "• Email hello@tuxedoai.com for detailed support\n" +
        "• Request immediate callback for urgent issues\n\n" +
        "What specific area can I help you with?",
      suggestedActions: ['continue_chat', 'contact_support', 'escalate_human', 'priority_callback'],
      escalationReason: 'support_request',
      confidence: 0.7
    };
  }
  
  if (hasTechnical || hasIntegration) {
    return {
      response: "That sounds like a technical question! Our solution architects are experts in implementation details and can provide the technical depth you need.\n\n" +
        "**Technical support options:**\n" +
        "• Schedule a technical demo with live code examples\n" +
        "• Get API documentation and integration guides\n" +
        "• Discuss architecture and deployment options\n" +
        "• Review security and compliance requirements\n\n" +
        "**I can help with general information about:**\n" +
        "• Our AI solutions and capabilities\n" +
        "• Implementation timelines\n" +
        "• Success stories from similar integrations\n\n" +
        "Would you like me to connect you with our technical team, or can I provide some general information first?",
      suggestedActions: ['schedule_technical_demo', 'contact_technical_team', 'show_integration_examples'],
      escalationReason: 'technical_question'
    };
  }
  
  if (hasPricing) {
    return {
      response: "Great question about pricing! Our solutions are customized based on your specific needs, so I'd love to connect you with our sales team for accurate pricing.\n\n" +
        "**Pricing factors include:**\n" +
        "• Transaction volume and data complexity\n" +
        "• Integration requirements\n" +
        "• Support level and SLA needs\n" +
        "• Industry-specific customizations\n\n" +
        "**Typical pricing ranges:**\n" +
        "• Small implementations: Starting at $2,000/month\n" +
        "• Enterprise solutions: Custom pricing with volume discounts\n" +
        "• ROI: Most clients see 300-500% ROI within first year\n\n" +
        "Would you like to schedule a demo where we can discuss pricing specific to your use case?",
      suggestedActions: ['schedule_pricing_demo', 'contact_sales', 'show_roi_calculator'],
      escalationReason: 'pricing_discussion'
    };
  }
  
  if (hasBusiness) {
    return {
      response: "That's a great business question! Our AI solutions are designed to drive measurable business impact across different industries.\n\n" +
        "**Business impact areas:**\n" +
        "• Revenue optimization (20-40% increase typical)\n" +
        "• Cost reduction through automation\n" +
        "• Risk mitigation and fraud prevention\n" +
        "• Customer retention and lifetime value\n\n" +
        "**I can help you explore:**\n" +
        "• ROI projections for your industry\n" +
        "• Case studies from similar businesses\n" +
        "• Implementation timelines and resources\n" +
        "• Success metrics and KPIs\n\n" +
        "What specific business challenge are you looking to solve with AI?",
      suggestedActions: ['show_business_cases', 'calculate_roi', 'schedule_business_demo'],
      escalationReason: 'business_discussion'
    };
  }
  
  // Generic fallback with intelligent suggestions
  return {
    response: "I want to make sure I give you the most helpful information! Let me understand what you're looking for.\n\n" +
      "**I can help you with:**\n" +
      "• **AI Solutions:** Credit scoring, upselling, churn prevention, fraud detection\n" +
      "• **Business Impact:** ROI calculations, case studies, implementation timelines\n" +
      "• **Technical Details:** API documentation, integration examples, architecture\n" +
      "• **Pricing:** Custom quotes, volume discounts, subscription options\n\n" +
      "**Or I can connect you directly with:**\n" +
      "• Sales team for pricing and business discussions\n" +
      "• Technical team for implementation questions\n" +
      "• Support team for account and service issues\n" +
      "• Schedule a personalized demo or consultation\n\n" +
      "**Quick options:**\n" +
      "• Type 'solutions' to see our AI offerings\n" +
      "• Type 'pricing' for cost information\n" +
      "• Type 'demo' to schedule a meeting\n" +
      "• Type 'human' to speak with a specialist\n\n" +
      "What would be most helpful for you right now?",
    suggestedActions: ['show_solutions', 'show_pricing', 'schedule_demo', 'escalate_human', 'contact_sales'],
    escalationReason: 'general_inquiry',
    confidence: 0.5
  };
}