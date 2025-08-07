import axios from 'axios';
import { WebSocketMessage } from '@/types';

export interface ChatResponse {
  response: string;
  sessionId: string;
  intent?: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  timestamp?: string;
  error?: string;
}

export interface ChatError {
  error: string;
  code?: string;
}

export interface ChatHealthStatus {
  status: string;
  timestamp: string;
  openaiConfigured: boolean;
  activeSessions: number;
}

export class ChatService {
  private baseUrl: string;
  private sessionId: string | null = null;
  private conversationHistory: Array<{ role: string; content: string }> = [];

  constructor(baseUrl: string = '/api/chat') {
    this.baseUrl = baseUrl;
  }

  /**
   * Send a message to the chat API
   */
  async sendMessage(message: string): Promise<string> {
    try {
      const response = await axios.post<ChatResponse>(this.baseUrl, {
        message,
        sessionId: this.sessionId,
        conversationHistory: this.conversationHistory,
      });

      // Store session ID for future requests
      if (response.data.sessionId) {
        this.sessionId = response.data.sessionId;
      }

      // Update conversation history
      if (response.data.conversationHistory) {
        this.conversationHistory = response.data.conversationHistory;
      }

      return response.data.response;
    } catch (error) {
      console.error('Chat service error:', error);
      
      // Return fallback response on error
      return this.getFallbackResponse(message);
    }
  }

  /**
   * Get chat service health status
   */
  async getHealthStatus(): Promise<ChatHealthStatus | null> {
    try {
      const response = await axios.get<ChatHealthStatus>(this.baseUrl);
      return response.data;
    } catch (error) {
      console.error('Health check error:', error);
      return null;
    }
  }

  /**
   * Get the current session ID
   */
  getSessionId(): string | null {
    return this.sessionId;
  }

  /**
   * Get conversation history
   */
  getConversationHistory(): Array<{ role: string; content: string }> {
    return [...this.conversationHistory];
  }

  /**
   * Reset the session
   */
  resetSession(): void {
    this.sessionId = null;
    this.conversationHistory = [];
  }

  /**
   * Fallback response when API is unavailable
   */
  private getFallbackResponse(message: string): string {
    // Import the intent recognition functions
    try {
      const { recognizeIntent, generateIntentResponse, getFallbackResponse } = require('./intentRecognition');
      
      const intentMatch = recognizeIntent(message, {
        previousMessages: this.conversationHistory,
        sessionData: { sessionId: this.sessionId }
      });

      if (intentMatch && intentMatch.confidence > 0.6) {
        return generateIntentResponse(intentMatch, {
          previousMessages: this.conversationHistory,
          sessionData: { sessionId: this.sessionId }
        });
      }

      return getFallbackResponse(message, {
        previousMessages: this.conversationHistory,
        sessionData: { sessionId: this.sessionId }
      });
    } catch (error) {
      console.error('Error using intent recognition in fallback:', error);
      return "I'm sorry, I'm having trouble connecting to our chat service right now. Please try again or contact our team directly at hello@tuxedoai.com for immediate assistance.";
    }
  }
}

/**
 * WebSocket Chat Service for real-time communication
 */
export class WebSocketChatService {
  private ws: WebSocket | null = null;
  private sessionId: string | null = null;
  private messageHandlers: ((message: WebSocketMessage) => void)[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private pingInterval: NodeJS.Timeout | null = null;
  private connectionState: 'disconnected' | 'connecting' | 'connected' | 'reconnecting' = 'disconnected';

  constructor(private wsUrl?: string) {}

  /**
   * Connect to WebSocket
   */
  async connect(): Promise<void> {
    if (this.connectionState === 'connecting' || this.connectionState === 'connected') {
      return;
    }

    this.connectionState = 'connecting';

    try {
      // Get WebSocket URL from API if not provided
      if (!this.wsUrl) {
        const response = await axios.get('/api/chat/websocket');
        this.wsUrl = response.data.wsUrl;
        this.sessionId = response.data.sessionId;
      }

      if (!this.wsUrl) {
        throw new Error('WebSocket URL not available');
      }

      // Create WebSocket connection
      this.ws = new WebSocket(this.wsUrl);

      // Set up event handlers
      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.connectionState = 'connected';
        this.reconnectAttempts = 0;
        this.startPingInterval();
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data) as WebSocketMessage;
          this.handleMessage(message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      this.ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        this.connectionState = 'disconnected';
        this.stopPingInterval();
        
        // Only attempt reconnect if it wasn't a clean close
        if (event.code !== 1000) {
          this.attemptReconnect();
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.connectionState = 'disconnected';
      };

      // Wait for connection to open
      await new Promise<void>((resolve, reject) => {
        if (!this.ws) {
          reject(new Error('WebSocket not initialized'));
          return;
        }

        const timeout = setTimeout(() => {
          reject(new Error('WebSocket connection timeout'));
        }, 10000);

        this.ws.onopen = () => {
          clearTimeout(timeout);
          console.log('WebSocket connected');
          this.connectionState = 'connected';
          this.reconnectAttempts = 0;
          this.startPingInterval();
          resolve();
        };

        this.ws.onerror = () => {
          clearTimeout(timeout);
          this.connectionState = 'disconnected';
          reject(new Error('WebSocket connection failed'));
        };
      });
      
    } catch (error) {
      console.error('WebSocket connection error:', error);
      this.connectionState = 'disconnected';
      throw new Error('Failed to establish WebSocket connection');
    }
  }

  /**
   * Start ping interval to keep connection alive
   */
  private startPingInterval(): void {
    this.pingInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          type: 'ping',
          sessionId: this.sessionId,
          timestamp: new Date().toISOString()
        }));
      }
    }, 30000); // Ping every 30 seconds
  }

  /**
   * Stop ping interval
   */
  private stopPingInterval(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  /**
   * Attempt to reconnect WebSocket
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      this.connectionState = 'disconnected';
      return;
    }

    this.connectionState = 'reconnecting';
    this.reconnectAttempts++;
    const delay = Math.min(Math.pow(2, this.reconnectAttempts) * 1000, 30000); // Exponential backoff with max 30s

    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    this.reconnectTimeout = setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
        this.connectionState = 'disconnected';
      });
    }, delay);
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(message: WebSocketMessage): void {
    this.messageHandlers.forEach(handler => {
      try {
        handler(message);
      } catch (error) {
        console.error('Message handler error:', error);
      }
    });
  }

  /**
   * Send message via WebSocket
   */
  async sendMessage(message: string): Promise<void> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }

    const messageData = {
      type: 'chat_message',
      content: message,
      sessionId: this.sessionId,
      timestamp: new Date().toISOString(),
    };

    this.ws.send(JSON.stringify(messageData));
  }

  /**
   * Add message handler
   */
  onMessage(handler: (message: WebSocketMessage) => void): void {
    this.messageHandlers.push(handler);
  }

  /**
   * Remove message handler
   */
  removeMessageHandler(handler: (message: WebSocketMessage) => void): void {
    const index = this.messageHandlers.indexOf(handler);
    if (index > -1) {
      this.messageHandlers.splice(index, 1);
    }
  }

  /**
   * Disconnect WebSocket
   */
  disconnect(): void {
    this.connectionState = 'disconnected';
    
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    this.stopPingInterval();

    if (this.ws) {
      this.ws.close(1000, 'Client disconnect'); // Clean close
      this.ws = null;
    }
  }

  /**
   * Get connection status
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN && this.connectionState === 'connected';
  }

  /**
   * Get connection state
   */
  getConnectionState(): string {
    return this.connectionState;
  }

  /**
   * Get session ID
   */
  getSessionId(): string | null {
    return this.sessionId;
  }

  /**
   * Force reconnect
   */
  async forceReconnect(): Promise<void> {
    this.disconnect();
    this.reconnectAttempts = 0;
    await this.connect();
  }
}

// Export singleton instance
export const chatService = new ChatService();
export const webSocketChatService = new WebSocketChatService();