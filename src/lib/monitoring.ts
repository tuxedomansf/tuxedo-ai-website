import * as Sentry from "@sentry/nextjs";

// Performance monitoring utilities
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, number> = new Map();

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  // Track Core Web Vitals
  trackWebVital(metric: {
    name: string;
    value: number;
    id: string;
    delta: number;
  }) {
    // Send to Sentry
    Sentry.addBreadcrumb({
      category: 'web-vital',
      message: `${metric.name}: ${metric.value}`,
      level: 'info',
      data: metric,
    });

    // Track in analytics
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', metric.name, {
        event_category: 'Web Vitals',
        value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
        event_label: metric.id,
        non_interaction: true,
      });
    }

    this.metrics.set(metric.name, metric.value);
  }

  // Track API response times
  trackApiCall(endpoint: string, duration: number, status: number) {
    Sentry.withScope((scope) => {
      scope.setTag('endpoint', endpoint);
      scope.setTag('status', status.toString());
      scope.setContext('api_call', {
        endpoint,
        duration,
        status,
      });
      
      if (status >= 400) {
        scope.setTag('error', true);
        Sentry.captureMessage(`API call failed: ${endpoint}`, 'warning');
      } else {
        Sentry.addBreadcrumb({
          category: 'api',
          message: `API call to ${endpoint}`,
          level: 'info',
          data: { duration, status },
        });
      }
    });

    // Track in analytics
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'api_call', {
        event_category: 'API',
        event_label: endpoint,
        value: duration,
        custom_map: {
          status: status.toString(),
        },
      });
    }
  }

  // Track user interactions
  trackUserInteraction(action: string, category: string, label?: string) {
    Sentry.addBreadcrumb({
      category: 'user-interaction',
      message: `${category}: ${action}`,
      level: 'info',
      data: { action, category, label },
    });

    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', action, {
        event_category: category,
        event_label: label,
      });
    }
  }

  // Track form submissions
  trackFormSubmission(formName: string, success: boolean, errors?: string[]) {
    Sentry.withScope((scope) => {
      scope.setTag('form_name', formName);
      scope.setTag('success', success.toString());
      scope.setContext('form_submission', {
        formName,
        success,
        errors,
      });
      
      if (!success && errors && errors.length > 0) {
        Sentry.captureMessage(`Form submission failed: ${formName}`, 'warning');
      } else {
        Sentry.addBreadcrumb({
          category: 'form',
          message: `Form submitted: ${formName}`,
          level: 'info',
          data: { success, errors },
        });
      }
    });

    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'form_submit', {
        event_category: 'Form',
        event_label: formName,
        value: success ? 1 : 0,
      });
    }
  }

  // Get current metrics
  getMetrics(): Record<string, number> {
    return Object.fromEntries(this.metrics);
  }
}

// Error tracking utilities
export class ErrorTracker {
  static captureException(error: Error, context?: Record<string, any>) {
    Sentry.withScope((scope) => {
      if (context) {
        Object.entries(context).forEach(([key, value]) => {
          scope.setContext(key, value);
        });
      }
      Sentry.captureException(error);
    });
  }

  static captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
    Sentry.captureMessage(message, level);
  }

  static setUserContext(user: {
    id?: string;
    email?: string;
    username?: string;
  }) {
    Sentry.setUser(user);
  }

  static addBreadcrumb(breadcrumb: {
    message: string;
    category?: string;
    level?: 'info' | 'warning' | 'error';
    data?: Record<string, any>;
  }) {
    Sentry.addBreadcrumb(breadcrumb);
  }
}

// Health check utilities
export class HealthChecker {
  private static checks: Map<string, () => Promise<boolean>> = new Map();

  static registerCheck(name: string, checkFn: () => Promise<boolean>) {
    this.checks.set(name, checkFn);
  }

  static async runHealthChecks(): Promise<{
    status: 'healthy' | 'unhealthy';
    checks: Record<string, boolean>;
    timestamp: string;
  }> {
    const results: Record<string, boolean> = {};
    let allHealthy = true;

    for (const [name, checkFn] of this.checks) {
      try {
        results[name] = await checkFn();
        if (!results[name]) {
          allHealthy = false;
        }
      } catch (error) {
        results[name] = false;
        allHealthy = false;
        ErrorTracker.captureException(error as Error, {
          healthCheck: name,
        });
      }
    }

    return {
      status: allHealthy ? 'healthy' : 'unhealthy',
      checks: results,
      timestamp: new Date().toISOString(),
    };
  }
}

// Initialize default health checks
HealthChecker.registerCheck('database', async () => {
  // Add database connectivity check if needed
  return true;
});

HealthChecker.registerCheck('external_apis', async () => {
  try {
    // Check if OpenAI API is accessible (without making actual calls)
    return !!process.env.OPENAI_API_KEY;
  } catch {
    return false;
  }
});

// Export singleton instances
export const performanceMonitor = PerformanceMonitor.getInstance();
export const errorTracker = ErrorTracker;
export const healthChecker = HealthChecker;