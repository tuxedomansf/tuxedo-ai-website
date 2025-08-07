import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  
  // Set tracesSampleRate to 1.0 to capture 100%
  // of the transactions for performance monitoring.
  // We recommend adjusting this value in production
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  
  // Capture Replay for 10% of all sessions,
  // plus for 100% of sessions with an error
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  
  // ...
  // Note: if you want to override the automatic release value, do not set a
  // `release` value here - use the environment variable `SENTRY_RELEASE`, so
  // that it will also get attached to your source maps
  
  environment: process.env.NODE_ENV,
  
  beforeSend(event, hint) {
    // Filter out development errors
    if (process.env.NODE_ENV === 'development') {
      return null;
    }
    
    // Filter out specific errors
    if (event.exception && hint.originalException) {
      const error = hint.originalException as Error;
      if (error && error.message) {
        // Filter out network errors that are not actionable
        if (error.message.includes('Network Error') || 
            error.message.includes('fetch')) {
          return null;
        }
      }
    }
    
    return event;
  },
  
  integrations: [
    Sentry.replayIntegration({
      // Mask all text content, but not attributes
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
});