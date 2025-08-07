'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, MessageCircle, X, Minimize2, Maximize2, User } from 'lucide-react';
import { ChatMessage, WebSocketMessage } from '@/types';
import { chatService, webSocketChatService } from '@/lib/chatService';
import { analytics } from '@/lib/analytics';
import Image from 'next/image';

interface ChatWidgetProps {
  className?: string;
  onSendMessage?: (message: string) => Promise<string>;
}

export default function ChatWidget({ className = '', onSendMessage }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: "Hello! I'm Tuxedo, your AI assistant. I'm here to help you learn about our AI solutions, pricing, case studies, and schedule demos. How can I assist you today?",
      sender: 'bot',
      timestamp: new Date(),
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isWebSocketConnected, setIsWebSocketConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, isMinimized]);

  // Initialize WebSocket connection when chat opens
  useEffect(() => {
    if (isOpen && !isWebSocketConnected) {
      initializeWebSocket();
    }

    return () => {
      if (webSocketChatService.isConnected()) {
        webSocketChatService.disconnect();
        setIsWebSocketConnected(false);
      }
    };
  }, [isOpen]);

  const initializeWebSocket = async () => {
    // Check if WebSocket is disabled via environment variable
    if (process.env.NEXT_PUBLIC_DISABLE_WEBSOCKET === 'true') {
      console.log('WebSocket disabled via environment variable');
      setIsWebSocketConnected(false);
      return;
    }

    try {
      await webSocketChatService.connect();
      setIsWebSocketConnected(true);
      
      // Set up message handler
      webSocketChatService.onMessage((message: WebSocketMessage) => {
        handleWebSocketMessage(message);
      });
      
      console.log('WebSocket connected successfully');
    } catch (error) {
      console.log('WebSocket connection failed, using HTTP fallback:', error);
      setIsWebSocketConnected(false);
    }
  };

  const handleWebSocketMessage = (message: WebSocketMessage) => {
    if (message.type === 'chat_response' && message.content) {
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: message.content,
        sender: 'bot',
        timestamp: new Date(),
        intent: message.intent,
        actions: message.actions || []
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    } else if (message.type === 'typing') {
      setIsTyping(true);
    } else if (message.type === 'error') {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: message.content || "I'm sorry, I'm having trouble responding right now. Please try again or contact our team directly at hello@tuxedoai.com",
        sender: 'bot',
        timestamp: new Date(),
        actions: ['contact_sales', 'escalate_human']
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
    } else if (message.type === 'human_escalation') {
      const escalationMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: message.content || "I'm connecting you with a human specialist who can provide more detailed assistance.",
        sender: 'bot',
        timestamp: new Date(),
        actions: ['contact_sales', 'schedule_call', 'send_email']
      };
      setMessages(prev => [...prev, escalationMessage]);
      setIsTyping(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputMessage.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);
    
    // Track user message
    analytics.trackChatMessage('user');

    try {
      if (onSendMessage) {
        // Use provided message handler
        const botResponse = await onSendMessage(userMessage.content);
        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: botResponse,
          sender: 'bot',
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botMessage]);
        setIsTyping(false);
      } else if (isWebSocketConnected && webSocketChatService.isConnected()) {
        // Use WebSocket for real-time communication
        await webSocketChatService.sendMessage(userMessage.content);
        // Response will be handled by handleWebSocketMessage
      } else {
        // Fall back to HTTP API
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate typing delay
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: userMessage.content,
            sessionId: chatService.getSessionId(),
            conversationHistory: chatService.getConversationHistory()
          }),
        });
        
        const data = await response.json();
        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: data.response,
          sender: 'bot',
          timestamp: new Date(),
          intent: data.intent,
          actions: data.actions || []
        };
        setMessages(prev => [...prev, botMessage]);
        setIsTyping(false);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: "I'm sorry, I'm having trouble responding right now. Please try again or contact our team directly at hello@tuxedoai.com",
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
    }
  };



  const handleHumanEscalation = async (reason: string = 'user_requested') => {
    const escalationMessage: ChatMessage = {
      id: Date.now().toString(),
      content: "I'd like to speak with a human representative",
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, escalationMessage]);
    setIsTyping(true);

    try {
      // Send escalation request to dedicated endpoint
      const response = await fetch('/api/chat/escalate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: chatService.getSessionId() || webSocketChatService.getSessionId(),
          reason,
          userMessage: 'User requested human assistance',
          conversationHistory: chatService.getConversationHistory()
        }),
      });

      const data = await response.json();
      
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: data.response || "I understand you'd like to speak with a human specialist. Please email us at hello@tuxedoai.com and our team will assist you promptly.",
        sender: 'bot',
        timestamp: new Date(),
        actions: data.suggestedActions || ['contact_sales', 'schedule_call', 'send_email']
      };
      
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
      
      // Track escalation
      analytics.trackChatEscalation(reason);
    } catch (error) {
      console.error('Error with human escalation:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: "I'd be happy to connect you with our team! Please email us at hello@tuxedoai.com or mention 'URGENT' in your subject line for priority support. Our specialists are available to help with detailed questions and can provide personalized assistance.",
        sender: 'bot',
        timestamp: new Date(),
        actions: ['contact_sales', 'priority_callback', 'send_email']
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
    }
  };

  const toggleChat = () => {
    const wasOpen = isOpen;
    setIsOpen(!isOpen);
    setIsMinimized(false);
    
    // Track chat start when opening
    if (!wasOpen) {
      analytics.trackChatStart();
    }
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  return (
    <div className={`fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50 ${className}`}>
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={toggleChat}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 sm:p-4 shadow-lg transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 touch-manipulation"
          aria-label="Open chat with Tuxedo AI"
        >
          <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-[calc(100vw-2rem)] sm:w-80 md:w-96 max-w-sm sm:max-w-none max-h-[70vh] sm:max-h-[600px] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-3 sm:p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Image
                  src="/tuxedo-avatar.svg"
                  alt="Tuxedo AI Avatar"
                  width={32}
                  height={32}
                  className="rounded-full bg-white p-1"
                />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h3 className="font-semibold text-sm">Tuxedo</h3>
                <p className="text-xs text-blue-100">AI Assistant</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleMinimize}
                className="text-white hover:text-blue-200 transition-colors p-2 touch-manipulation"
                aria-label={isMinimized ? "Maximize chat" : "Minimize chat"}
              >
                {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
              </button>
              <button
                onClick={toggleChat}
                className="text-white hover:text-blue-200 transition-colors p-2 touch-manipulation"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          {!isMinimized && (
            <>
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 max-h-60 sm:max-h-80">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start space-x-2 max-w-[80%] ${message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                        message.sender === 'user' 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-100'
                      }`}>
                        {message.sender === 'user' ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <Image
                            src="/tuxedo-avatar.svg"
                            alt="Tuxedo"
                            width={20}
                            height={20}
                            className="rounded-full"
                          />
                        )}
                      </div>
                      <div className={`rounded-2xl px-4 py-2 ${
                        message.sender === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        <p className="text-sm whitespace-pre-line">{message.content}</p>
                        <p className={`text-xs mt-1 ${
                          message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        
                        {/* Action Buttons for Bot Messages */}
                        {message.sender === 'bot' && message.actions && message.actions.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {message.actions.includes('contact_sales') && (
                              <a
                                href="mailto:hello@tuxedoai.com?subject=Sales%20Inquiry&body=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Tuxedo%20AI%20solutions."
                                className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded-full transition-colors"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                📧 Email Sales
                              </a>
                            )}
                            {message.actions.includes('schedule_call') && (
                              <a
                                href="mailto:hello@tuxedoai.com?subject=Schedule%20Consultation&body=I%27d%20like%20to%20schedule%20a%20consultation%20to%20discuss%20Tuxedo%20AI%20solutions."
                                className="text-xs bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded-full transition-colors"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                📞 Schedule Call
                              </a>
                            )}
                            {message.actions.includes('contact_technical_team') && (
                              <a
                                href="mailto:hello@tuxedoai.com?subject=Technical%20Inquiry&body=I%20have%20technical%20questions%20about%20Tuxedo%20AI%20implementation."
                                className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded-full transition-colors"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                🔧 Technical Team
                              </a>
                            )}
                            {message.actions.includes('schedule_technical_demo') && (
                              <a
                                href="mailto:hello@tuxedoai.com?subject=Technical%20Demo%20Request&body=I%27d%20like%20to%20schedule%20a%20technical%20demo%20with%20your%20solution%20architects."
                                className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded-full transition-colors"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                🎯 Technical Demo
                              </a>
                            )}
                            {message.actions.includes('priority_callback') && (
                              <a
                                href="mailto:hello@tuxedoai.com?subject=URGENT%20-%20Priority%20Callback%20Request&body=This%20is%20an%20urgent%20request%20for%20a%20priority%20callback."
                                className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded-full transition-colors"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                🚨 Priority Callback
                              </a>
                            )}
                            {message.actions.includes('show_solutions') && (
                              <button
                                onClick={() => setInputMessage("Tell me more about your AI solutions")}
                                className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded-full transition-colors"
                              >
                                🔍 View Solutions
                              </button>
                            )}
                            {message.actions.includes('schedule_demo') && (
                              <button
                                onClick={() => setInputMessage("I'd like to schedule a demo")}
                                className="text-xs bg-orange-600 hover:bg-orange-700 text-white px-2 py-1 rounded-full transition-colors"
                              >
                                🎯 Schedule Demo
                              </button>
                            )}
                            {message.actions.includes('show_case_study') && (
                              <button
                                onClick={() => setInputMessage("Show me detailed case studies")}
                                className="text-xs bg-teal-600 hover:bg-teal-700 text-white px-2 py-1 rounded-full transition-colors"
                              >
                                📊 Case Studies
                              </button>
                            )}
                            {message.actions.includes('show_pricing') && (
                              <button
                                onClick={() => setInputMessage("What's your pricing structure?")}
                                className="text-xs bg-yellow-600 hover:bg-yellow-700 text-white px-2 py-1 rounded-full transition-colors"
                              >
                                💰 Pricing Info
                              </button>
                            )}
                            {message.actions.includes('escalate_human') && (
                              <button
                                onClick={() => handleHumanEscalation()}
                                className="text-xs bg-gray-600 hover:bg-gray-700 text-white px-2 py-1 rounded-full transition-colors"
                              >
                                👤 Talk to Human
                              </button>
                            )}
                            {message.actions.includes('show_business_cases') && (
                              <button
                                onClick={() => setInputMessage("Show me business impact examples")}
                                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded-full transition-colors"
                              >
                                📈 Business Cases
                              </button>
                            )}
                            {message.actions.includes('schedule_business_consultation') && (
                              <a
                                href="mailto:hello@tuxedoai.com?subject=Business%20Consultation%20Request&body=I%27d%20like%20to%20schedule%20a%20business%20consultation%20to%20discuss%20AI%20solutions.%0A%0ACompany:%0AIndustry:%0APreferred%20times:%0A-%20Option%201:%0A-%20Option%202:%0A-%20Option%203:%0A%0ATimezone:%0ABusiness%20challenges%20to%20discuss:"
                                className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded-full transition-colors"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                💼 Business Consultation
                              </a>
                            )}
                            {message.actions.includes('contact_support') && (
                              <a
                                href="mailto:hello@tuxedoai.com?subject=Support%20Request&body=I%20need%20support%20with%20Tuxedo%20AI%20solutions.%0A%0AType%20of%20support%20needed:%0ADescription%20of%20issue:"
                                className="text-xs bg-gray-600 hover:bg-gray-700 text-white px-2 py-1 rounded-full transition-colors"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                🛠️ Support
                              </a>
                            )}
                            {message.actions.includes('continue_chat') && (
                              <button
                                onClick={() => setInputMessage("I'd like to continue our conversation")}
                                className="text-xs bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded-full transition-colors"
                              >
                                💬 Continue Chat
                              </button>
                            )}
                            {message.actions.includes('show_detailed_comparison') && (
                              <button
                                onClick={() => setInputMessage("Show me a detailed comparison with competitors")}
                                className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded-full transition-colors"
                              >
                                🔍 Detailed Comparison
                              </button>
                            )}
                            {message.actions.includes('emergency_support') && (
                              <a
                                href="mailto:hello@tuxedoai.com?subject=EMERGENCY%20-%20Critical%20Support%20Needed&body=This%20is%20a%20critical%20emergency%20requiring%20immediate%20attention.%0A%0AUrgency%20level:%20CRITICAL%0AContact%20phone:%0ABest%20time%20to%20call:%20ASAP%0ADescription%20of%20emergency:"
                                className="text-xs bg-red-700 hover:bg-red-800 text-white px-2 py-1 rounded-full transition-colors animate-pulse"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                🚨 Emergency Support
                              </a>
                            )}
                            {message.actions.includes('escalate_urgent') && (
                              <button
                                onClick={() => handleHumanEscalation('urgent_request')}
                                className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded-full transition-colors"
                              >
                                ⚡ Urgent Escalation
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="flex items-start space-x-2 max-w-[80%]">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <Image
                          src="/tuxedo-avatar.svg"
                          alt="Tuxedo"
                          width={20}
                          height={20}
                          className="rounded-full"
                        />
                      </div>
                      <div className="bg-gray-100 rounded-2xl px-4 py-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t border-gray-200 p-3 sm:p-4">
                <form onSubmit={handleSendMessage} className="flex space-x-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-3 sm:px-4 py-2 sm:py-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-sm touch-manipulation"
                    disabled={isTyping}
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isTyping}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-2xl px-3 sm:px-4 py-2 transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 touch-manipulation"
                    aria-label="Send message"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
                
                {/* Quick Actions */}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => setInputMessage("Tell me about your AI solutions")}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-full transition-colors touch-manipulation"
                  >
                    AI Solutions
                  </button>
                  <button
                    onClick={() => setInputMessage("What's your pricing?")}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-full transition-colors touch-manipulation"
                  >
                    Pricing
                  </button>
                  <button
                    onClick={() => setInputMessage("Show me case studies")}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-full transition-colors touch-manipulation"
                  >
                    Case Studies
                  </button>
                  <button
                    onClick={() => setInputMessage("Schedule a demo")}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-full transition-colors touch-manipulation"
                  >
                    Schedule Demo
                  </button>
                  <button
                    onClick={() => handleHumanEscalation()}
                    className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-2 rounded-full transition-colors touch-manipulation"
                  >
                    Talk to Human
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}