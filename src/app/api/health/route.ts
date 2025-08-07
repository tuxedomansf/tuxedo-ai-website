import { NextResponse } from 'next/server';
import { healthChecker } from '@/lib/monitoring';

export async function GET() {
  try {
    const healthStatus = await healthChecker.runHealthChecks();
    
    const status = healthStatus.status === 'healthy' ? 200 : 503;
    
    return NextResponse.json(healthStatus, { status });
  } catch (error) {
    console.error('Health check failed:', error);
    
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: 'Health check system failure',
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}

// Simple ping endpoint for uptime monitoring
export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}