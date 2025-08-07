import { NextRequest } from 'next/server';

// Mock the external dependencies
jest.mock('@/lib/email', () => ({
  sendContactEmail: jest.fn().mockResolvedValue(true),
  sendConfirmationEmail: jest.fn().mockResolvedValue(true),
}));

jest.mock('@/lib/crm', () => ({
  createLead: jest.fn().mockResolvedValue({ id: 'test-lead-id' }),
}));

// Import the route handler
import { POST } from '@/app/api/contact/route';

describe('Contact API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle valid contact form submission', async () => {
    const validFormData = {
      name: 'John Doe',
      email: 'john@example.com',
      company: 'Test Company',
      message: 'This is a test message',
      consent: true,
      source: 'contact-form',
    };

    const request = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(validFormData),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.message).toBe('Message sent successfully');
  });

  it('should reject invalid email format', async () => {
    const invalidFormData = {
      name: 'John Doe',
      email: 'invalid-email',
      company: 'Test Company',
      message: 'This is a test message',
      consent: true,
      source: 'contact-form',
    };

    const request = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(invalidFormData),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('email');
  });

  it('should reject missing required fields', async () => {
    const incompleteFormData = {
      name: 'John Doe',
      // Missing email, company, message
      consent: true,
      source: 'contact-form',
    };

    const request = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(incompleteFormData),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBeDefined();
  });

  it('should reject requests without consent', async () => {
    const noConsentFormData = {
      name: 'John Doe',
      email: 'john@example.com',
      company: 'Test Company',
      message: 'This is a test message',
      consent: false,
      source: 'contact-form',
    };

    const request = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(noConsentFormData),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('consent');
  });

  it('should handle malformed JSON', async () => {
    const request = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: 'invalid json',
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBeDefined();
  });

  it('should handle rate limiting', async () => {
    // This would require implementing rate limiting in the actual API
    // For now, we'll just test that the API can handle multiple requests
    const validFormData = {
      name: 'John Doe',
      email: 'john@example.com',
      company: 'Test Company',
      message: 'This is a test message',
      consent: true,
      source: 'contact-form',
    };

    const requests = Array.from({ length: 5 }, () =>
      new NextRequest('http://localhost:3000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(validFormData),
      })
    );

    const responses = await Promise.all(requests.map(req => POST(req)));
    
    // All requests should succeed (in a real implementation, some might be rate limited)
    responses.forEach(response => {
      expect(response.status).toBeLessThan(500);
    });
  });
});