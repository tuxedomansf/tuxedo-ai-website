# Monitoring & Error Tracking Guide

This document outlines the monitoring and error tracking setup for the Tuxedo AI website.

## Overview

The monitoring system includes:
- **Error Tracking**: Sentry for application errors and performance monitoring
- **Performance Monitoring**: Core Web Vitals tracking and performance metrics
- **Health Checks**: API endpoints for system health monitoring
- **Uptime Monitoring**: External monitoring for site availability
- **Analytics**: Google Analytics for user behavior tracking

## Error Tracking with Sentry

### Setup

1. Create a Sentry account at [sentry.io](https://sentry.io)
2. Create a new project for the website
3. Configure environment variables:

```bash
NEXT_PUBLIC_SENTRY_DSN=https://your-dsn@sentry.io/project-id
SENTRY_ORG=your-organization
SENTRY_PROJECT=your-project-name
SENTRY_AUTH_TOKEN=your-auth-token
```

### Features

- **Automatic Error Capture**: Unhandled exceptions and promise rejections
- **Performance Monitoring**: Transaction tracking and performance metrics
- **Session Replay**: Visual reproduction of user sessions with errors
- **Release Tracking**: Error tracking across deployments
- **Custom Context**: User information and custom data with errors

### Usage

```typescript
import { errorTracker } from '@/lib/monitoring';

// Capture exceptions
try {
  // risky operation
} catch (error) {
  errorTracker.captureException(error, {
    context: 'user-action',
    userId: user.id,
  });
}

// Add breadcrumbs
errorTracker.addBreadcrumb({
  message: 'User clicked submit button',
  category: 'ui',
  level: 'info',
});
```

## Performance Monitoring

### Core Web Vitals

The system automatically tracks:
- **LCP (Largest Contentful Paint)**: Loading performance
- **FID (First Input Delay)**: Interactivity
- **CLS (Cumulative Layout Shift)**: Visual stability
- **FCP (First Contentful Paint)**: Perceived loading speed
- **TTFB (Time to First Byte)**: Server response time

### Custom Metrics

```typescript
import { performanceMonitor } from '@/lib/monitoring';

// Track API calls
performanceMonitor.trackApiCall('/api/contact', 250, 200);

// Track user interactions
performanceMonitor.trackUserInteraction('click', 'button', 'cta-hero');

// Track form submissions
performanceMonitor.trackFormSubmission('contact-form', true);
```

### Monitoring Dashboard

Access the monitoring dashboard at `/admin/monitoring` (requires authentication in production).

## Health Checks

### API Endpoint

The health check endpoint is available at `/api/health`:

```bash
# Check system health
curl https://tuxedoai.com/api/health

# Simple ping check
curl -I https://tuxedoai.com/api/health
```

### Response Format

```json
{
  "status": "healthy",
  "checks": {
    "database": true,
    "external_apis": true
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Custom Health Checks

Add custom health checks:

```typescript
import { healthChecker } from '@/lib/monitoring';

healthChecker.registerCheck('custom-service', async () => {
  try {
    // Check your service
    const response = await fetch('https://api.example.com/health');
    return response.ok;
  } catch {
    return false;
  }
});
```

## Uptime Monitoring

### Built-in Monitor

Use the included uptime monitoring script:

```bash
# Continuous monitoring
node scripts/uptime-monitor.js

# Single check (useful for cron jobs)
node scripts/uptime-monitor.js --once
```

### Configuration

Set environment variables:

```bash
MONITOR_URL=https://tuxedoai.com
WEBHOOK_URL=https://your-webhook-endpoint.com/alerts
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK
```

### Cron Job Setup

Add to crontab for regular checks:

```bash
# Check every 5 minutes
*/5 * * * * /usr/bin/node /path/to/scripts/uptime-monitor.js --once
```

### External Services

Consider using external uptime monitoring services:
- **Pingdom**: Comprehensive uptime monitoring
- **UptimeRobot**: Free uptime monitoring
- **StatusCake**: Global monitoring network
- **Better Uptime**: Modern uptime monitoring

## Alerting

### Sentry Alerts

Configure alerts in Sentry dashboard:
1. Go to Alerts → Create Alert Rule
2. Set conditions (error rate, performance degradation)
3. Configure notifications (email, Slack, PagerDuty)

### Custom Alerts

The monitoring system supports:
- **Webhook notifications**: Custom HTTP endpoints
- **Slack integration**: Direct Slack channel notifications
- **Email alerts**: SMTP-based email notifications

### Alert Thresholds

Recommended thresholds:
- **Error Rate**: > 1% in 5 minutes
- **Response Time**: > 3 seconds average
- **Uptime**: < 99.9% in 24 hours
- **Core Web Vitals**: LCP > 4s, FID > 300ms, CLS > 0.25

## Logging

### Application Logs

Logs are automatically captured by Vercel and Sentry:
- **Console logs**: Available in Vercel dashboard
- **Error logs**: Captured by Sentry with stack traces
- **Performance logs**: Tracked in monitoring dashboard

### Log Levels

Use appropriate log levels:
```typescript
console.log('Info message');     // General information
console.warn('Warning message'); // Potential issues
console.error('Error message');  // Actual errors
```

### Structured Logging

For better searchability:
```typescript
console.log(JSON.stringify({
  level: 'info',
  message: 'User action completed',
  userId: user.id,
  action: 'form_submit',
  timestamp: new Date().toISOString(),
}));
```

## Analytics Integration

### Google Analytics 4

Performance metrics are automatically sent to GA4:
- **Core Web Vitals**: Custom events for performance tracking
- **API Calls**: Response time and status tracking
- **User Interactions**: Button clicks and form submissions

### Custom Events

Track custom events:
```typescript
// Via monitoring system
performanceMonitor.trackUserInteraction('download', 'resource', 'whitepaper');

// Direct GA4
gtag('event', 'custom_action', {
  event_category: 'engagement',
  event_label: 'feature_usage',
  value: 1,
});
```

## Troubleshooting

### Common Issues

1. **High Error Rate**
   - Check Sentry dashboard for error patterns
   - Review recent deployments
   - Check external service status

2. **Poor Performance**
   - Review Core Web Vitals in monitoring dashboard
   - Check image optimization
   - Analyze bundle size

3. **Uptime Issues**
   - Check health endpoint: `/api/health`
   - Review Vercel status page
   - Verify DNS configuration

### Debug Commands

```bash
# Test health endpoint
curl -v https://tuxedoai.com/api/health

# Check performance
npm run build && npm run start

# Test monitoring script
node scripts/uptime-monitor.js --once

# View Vercel logs
vercel logs
```

### Performance Optimization

1. **Monitor Core Web Vitals regularly**
2. **Set performance budgets**
3. **Use performance monitoring alerts**
4. **Regular performance audits**

## Maintenance

### Regular Tasks

1. **Weekly**: Review error trends and performance metrics
2. **Monthly**: Update monitoring thresholds and alert rules
3. **Quarterly**: Performance audit and optimization review
4. **Annually**: Monitoring system review and updates

### Monitoring the Monitors

- **Health check monitoring**: Ensure health endpoints are working
- **Alert testing**: Regular test of notification systems
- **Dashboard review**: Verify monitoring dashboards are accurate
- **Backup monitoring**: Secondary monitoring for critical systems

## Security Considerations

- **API Keys**: Store monitoring API keys securely
- **Access Control**: Restrict monitoring dashboard access
- **Data Privacy**: Ensure monitoring complies with privacy policies
- **Sensitive Data**: Filter sensitive information from logs and errors

## Support

For monitoring issues:
1. Check monitoring dashboard first
2. Review Sentry error reports
3. Verify external service status
4. Contact monitoring service support if needed
5. Escalate to development team for application issues