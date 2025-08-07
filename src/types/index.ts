export interface Solution {
  id: string;
  title: string;
  slug: string;
  category: string;
  industry: string[];
  problemStatement: string;
  approach: string;
  benefits: string[];
  kpis: string[];
  featured: boolean;
  image: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
  linkedinUrl: string;
  order: number;
}

export interface Testimonial {
  id: string;
  clientName: string;
  company: string;
  role: string;
  content: string;
  rating: number;
  logo: string;
  featured: boolean;
}

export interface CaseStudy {
  id: string;
  title: string;
  slug: string;
  client: string;
  industry: string;
  challenge: string;
  solution: string;
  results: string[];
  image: string;
  featured: boolean;
}

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  intent?: string;
  actions?: string[];
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  userId?: string;
  status: 'active' | 'escalated' | 'closed';
}

export interface ContactFormData {
  name: string;
  email: string;
  company: string;
  message: string;
  source: string;
  consent: boolean;
}

export interface NewsletterSignup {
  email: string;
  source: string;
}

export interface SEOData {
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
  canonicalUrl?: string;
}

export interface WebSocketMessage {
  type: 'connection_established' | 'chat_response' | 'error' | 'typing' | 'status' | 'ping' | 'pong' | 'human_escalation';
  content?: string;
  sessionId: string;
  timestamp?: string;
  message?: string;
  intent?: string;
  actions?: string[];
}

export interface IntentMatchDetails {
  keywordMatches: number;
  patternMatches: number;
  contextBoost: number;
  exactPhraseBonus: number;
}

export interface EnhancedIntentMatch {
  intent: {
    name: string;
    confidence: number;
  };
  confidence: number;
  extractedData?: Record<string, any>;
  matchDetails?: IntentMatchDetails;
}