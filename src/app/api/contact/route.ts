import { NextRequest, NextResponse } from 'next/server';
import { createCRMIntegration } from '@/lib/crm';
import { createEmailService } from '@/lib/email';
import { validateAndSanitizeContactForm, validateCaptcha, isBotRequest, hashSensitiveData } from '@/lib/security';
import { z } from 'zod';

// Enhanced validation schema using Zod
const contactFormSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes'),
  
  email: z.string()
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters'),
  
  company: z.string()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name must be less than 100 characters'),
  
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be less than 2000 characters'),
  
  consent: z.boolean()
    .refine(val => val === true, {
      message: 'You must agree to the privacy policy'
    }),
  
  source: z.string()
});

// Validation function using Zod
function validateContactForm(data: unknown): { valid: boolean; errors?: string[] } {
  try {
    contactFormSchema.parse(data);
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.issues.map(err => `${err.path.join('.')}: ${err.message}`);
      return { valid: false, errors };
    }
    return { valid: false, errors: ['Invalid form data'] };
  }
}

// Rate limiting with enhanced tracking (simple in-memory store - use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number; lastAttempt: number }>();

function checkRateLimit(ip: string): { allowed: boolean; remainingRequests?: number; resetTime?: number } {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 5; // Max 5 requests per 15 minutes

  const record = rateLimitStore.get(ip);
  
  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + windowMs, lastAttempt: now });
    return { allowed: true, remainingRequests: maxRequests - 1, resetTime: now + windowMs };
  }
  
  // Update last attempt time
  record.lastAttempt = now;
  
  if (record.count >= maxRequests) {
    return { allowed: false, remainingRequests: 0, resetTime: record.resetTime };
  }
  
  record.count++;
  return { allowed: true, remainingRequests: maxRequests - record.count, resetTime: record.resetTime };
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP and User-Agent for security checks
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const userAgent = request.headers.get('user-agent') || '';
    
    // Check if request is from a bot
    if (isBotRequest(userAgent)) {
      console.warn(`Bot request detected from ${hashSensitiveData(ip)}: ${userAgent}`);
      return NextResponse.json(
        { error: 'Automated requests are not allowed' },
        { status: 403 }
      );
    }
    
    // Check rate limit
    const rateLimitResult = checkRateLimit(ip);
    if (!rateLimitResult.allowed) {
      const resetDate = new Date(rateLimitResult.resetTime || 0).toISOString();
      return NextResponse.json(
        { 
          error: 'Too many requests. Please try again later.',
          resetTime: resetDate
        },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((rateLimitResult.resetTime || 0 - Date.now()) / 1000).toString(),
            'X-RateLimit-Limit': '5',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': resetDate
          }
        }
      );
    }

    // Parse request body with size limit
    const body = await request.json();
    
    // Validate CAPTCHA if provided
    if (body.captchaToken) {
      const captchaValid = await validateCaptcha(body.captchaToken);
      if (!captchaValid) {
        return NextResponse.json(
          { error: 'CAPTCHA validation failed. Please try again.' },
          { status: 400 }
        );
      }
    }
    
    // Validate and sanitize form data using security utility
    const validationResult = validateAndSanitizeContactForm(body);
    if (!validationResult.isValid) {
      return NextResponse.json(
        { 
          error: 'Invalid form data. Please check all required fields.',
          details: validationResult.errors 
        },
        { status: 400 }
      );
    }

    const sanitizedData = validationResult.sanitizedData!;

    // Initialize services
    const crmService = createCRMIntegration();
    const emailService = createEmailService();

    // Process form submission in parallel
    const [crmResult, confirmationSent, notificationSent] = await Promise.allSettled([
      crmService.createLead(sanitizedData),
      emailService.sendConfirmationEmail(sanitizedData),
      emailService.sendNotificationEmail(sanitizedData)
    ]);

    // Check if CRM integration succeeded
    if (crmResult.status === 'rejected') {
      console.error('CRM integration failed:', crmResult.reason);
      // Continue processing even if CRM fails
    }

    // Check if emails were sent
    if (confirmationSent.status === 'rejected') {
      console.error('Confirmation email failed:', confirmationSent.reason);
    }

    if (notificationSent.status === 'rejected') {
      console.error('Notification email failed:', notificationSent.reason);
    }

    // Log successful submission (with hashed sensitive data)
    console.log('Contact form submitted successfully:', {
      leadId: crmResult.status === 'fulfilled' ? crmResult.value.id : 'failed',
      emailHash: hashSensitiveData(sanitizedData.email),
      company: sanitizedData.company,
      ipHash: hashSensitiveData(ip),
      timestamp: new Date().toISOString()
    });

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Thank you for your message. We\'ll get back to you within 24 hours.',
      leadId: crmResult.status === 'fulfilled' ? crmResult.value.id : undefined
    });

  } catch (error) {
    console.error('Contact form submission error:', error);
    
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}

// Handle OPTIONS request for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}