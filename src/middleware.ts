import { NextRequest, NextResponse } from 'next/server';

// Rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limiting configuration
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 100; // requests per window
const API_RATE_LIMIT_MAX_REQUESTS = 20; // API requests per window

// Clean up expired entries
function cleanupRateLimitStore() {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}

// Get client identifier (IP + User-Agent hash for better uniqueness)
function getClientId(request: NextRequest): string {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 
    request.headers.get('x-real-ip') || 
    'unknown';
  
  const userAgent = request.headers.get('user-agent') || '';
  // Simple hash of user agent for additional uniqueness
  const userAgentHash = userAgent.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  return `${ip}-${userAgentHash}`;
}

// Rate limiting function
function rateLimit(clientId: string, maxRequests: number): { allowed: boolean; remaining: number; resetTime: number } {
  cleanupRateLimitStore();
  
  const now = Date.now();
  
  let clientData = rateLimitStore.get(clientId);
  
  if (!clientData || clientData.resetTime <= now) {
    // New window or expired
    clientData = {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW
    };
    rateLimitStore.set(clientId, clientData);
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetTime: clientData.resetTime
    };
  }
  
  if (clientData.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: clientData.resetTime
    };
  }
  
  clientData.count++;
  rateLimitStore.set(clientId, clientData);
  
  return {
    allowed: true,
    remaining: maxRequests - clientData.count,
    resetTime: clientData.resetTime
  };
}

// Input sanitization function (unused but kept for future use)
// function sanitizeInput(input: string): string {
//   return input
//     .replace(/[<>]/g, '') // Remove potential HTML tags
//     .replace(/javascript:/gi, '') // Remove javascript: protocol
//     .replace(/on\w+=/gi, '') // Remove event handlers
//     .trim();
// }

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const clientId = getClientId(request);
  
  // Apply rate limiting
  const isApiRoute = pathname.startsWith('/api/');
  const maxRequests = isApiRoute ? API_RATE_LIMIT_MAX_REQUESTS : RATE_LIMIT_MAX_REQUESTS;
  const rateLimitResult = rateLimit(clientId, maxRequests);
  
  if (!rateLimitResult.allowed) {
    return new NextResponse(
      JSON.stringify({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
          'X-RateLimit-Limit': maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': rateLimitResult.resetTime.toString(),
        },
      }
    );
  }
  
  // Security checks for suspicious patterns
  const userAgent = request.headers.get('user-agent') || '';
  const suspiciousPatterns = [
    /sqlmap/i,
    /nikto/i,
    /nessus/i,
    /burpsuite/i,
    /nmap/i,
    /<script/i,
    /javascript:/i,
    /vbscript:/i,
    /onload=/i,
    /onerror=/i
  ];
  
  const isSuspicious = suspiciousPatterns.some(pattern => 
    pattern.test(userAgent) || 
    pattern.test(pathname) || 
    pattern.test(request.nextUrl.search)
  );
  
  if (isSuspicious) {
    console.warn(`Suspicious request detected from ${clientId}: ${pathname}`);
    return new NextResponse('Forbidden', { status: 403 });
  }
  
  // Add security headers to response
  const response = NextResponse.next();
  
  // Add rate limit headers
  response.headers.set('X-RateLimit-Limit', maxRequests.toString());
  response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
  response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
  
  // Additional security headers for API routes
  if (isApiRoute) {
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  }
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};