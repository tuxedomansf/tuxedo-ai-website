import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ChatWidget from '../ChatWidget';

// Mock the analytics module
jest.mock('@/lib/analytics', () => ({
  analytics: {
    trackChatStart: jest.fn(),
    trackChatMessage: jest.fn(),
  },
}));

// Mock the chat service
jest.mock('@/lib/chatService', () => ({
  chatService: {
    sendMessage: jest.fn().mockResolvedValue('Mock bot response'),
    getSessionId: jest.fn().mockReturnValue('mock-session-id'),
    getConversationHistory: jest.fn().mockReturnValue([]),
  },
  webSocketChatService: {
    connect: jest.fn().mockResolvedValue(undefined),
    disconnect: jest.fn(),
    isConnected: jest.fn().mockReturnValue(false),
    sendMessage: jest.fn(),
    onMessage: jest.fn(),
  },
}));

// Mock Next.js Image component
jest.mock('next/image', () => {
  return function MockImage({ src, alt, ...props }: any) {
    return <img src={src} alt={alt} {...props} />;
  };
});

describe('ChatWidget', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock scrollIntoView for jsdom
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('renders chat button when closed', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    expect(chatButton).toBeInTheDocument();
  });

  it('opens chat window when button is clicked', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    fireEvent.click(chatButton);
    
    expect(screen.getByText('Tuxedo')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
  });

  it('displays initial welcome message', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    fireEvent.click(chatButton);
    
    expect(screen.getByText(/Hello! I'm Tuxedo, your AI assistant/)).toBeInTheDocument();
  });

  it('displays Tuxedo avatar in header and messages', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    fireEvent.click(chatButton);
    
    const avatars = screen.getAllByAltText('Tuxedo AI Avatar');
    expect(avatars.length).toBeGreaterThan(0);
  });

  it('has message input field and send button', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    fireEvent.click(chatButton);
    
    expect(screen.getByPlaceholderText('Type your message...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument();
  });

  it('displays quick action buttons', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    fireEvent.click(chatButton);
    
    expect(screen.getByText('AI Solutions')).toBeInTheDocument();
    expect(screen.getByText('Pricing')).toBeInTheDocument();
    expect(screen.getByText('Case Studies')).toBeInTheDocument();
    expect(screen.getByText('Schedule Demo')).toBeInTheDocument();
    expect(screen.getByText('Talk to Human')).toBeInTheDocument();
  });

  it('can be minimized and maximized', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    fireEvent.click(chatButton);
    
    const minimizeButton = screen.getByRole('button', { name: /minimize chat/i });
    fireEvent.click(minimizeButton);
    
    // When minimized, message area should not be visible
    expect(screen.queryByPlaceholderText('Type your message...')).not.toBeInTheDocument();
    
    const maximizeButton = screen.getByRole('button', { name: /maximize chat/i });
    fireEvent.click(maximizeButton);
    
    // When maximized, message area should be visible again
    expect(screen.getByPlaceholderText('Type your message...')).toBeInTheDocument();
  });

  it('can be closed', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    fireEvent.click(chatButton);
    
    const closeButton = screen.getByRole('button', { name: /close chat/i });
    fireEvent.click(closeButton);
    
    // Should return to closed state
    expect(screen.getByRole('button', { name: /open chat with tuxedo ai/i })).toBeInTheDocument();
    expect(screen.queryByText('Tuxedo')).not.toBeInTheDocument();
  });

  it('sends message when form is submitted', async () => {
    const mockSendMessage = jest.fn().mockResolvedValue('Mock response');
    render(<ChatWidget onSendMessage={mockSendMessage} />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    fireEvent.click(chatButton);
    
    const input = screen.getByPlaceholderText('Type your message...');
    const sendButton = screen.getByRole('button', { name: /send message/i });
    
    fireEvent.change(input, { target: { value: 'Test message' } });
    fireEvent.click(sendButton);
    
    await waitFor(() => {
      expect(mockSendMessage).toHaveBeenCalledWith('Test message');
    });
  });

  it('populates input when quick action button is clicked', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    fireEvent.click(chatButton);
    
    const pricingButton = screen.getByText('Pricing');
    fireEvent.click(pricingButton);
    
    const input = screen.getByPlaceholderText('Type your message...') as HTMLInputElement;
    expect(input.value).toBe("What's your pricing?");
  });

  it('has proper accessibility attributes', () => {
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button', { name: /open chat with tuxedo ai/i });
    expect(chatButton).toHaveAttribute('aria-label', 'Open chat with Tuxedo AI');
    
    fireEvent.click(chatButton);
    
    const closeButton = screen.getByRole('button', { name: /close chat/i });
    expect(closeButton).toHaveAttribute('aria-label', 'Close chat');
    
    const minimizeButton = screen.getByRole('button', { name: /minimize chat/i });
    expect(minimizeButton).toHaveAttribute('aria-label', 'Minimize chat');
    
    const sendButton = screen.getByRole('button', { name: /send message/i });
    expect(sendButton).toHaveAttribute('aria-label', 'Send message');
  });
});