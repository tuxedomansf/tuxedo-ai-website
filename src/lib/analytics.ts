'use client';

// Google Analytics 4 Event Tracking
declare global {
  interface Window {
    gtag: (
      command: 'config' | 'event' | 'js' | 'set',
      targetId: string | Date,
      config?: Record<string, unknown>
    ) => void;
    dataLayer: Record<string, unknown>[];
  }
}

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-XXXXXXXXXX';

// Initialize Google Analytics
export const initGA = () => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_title: document.title,
      page_location: window.location.href,
    });
  }
};

// Track page views
export const trackPageView = (url: string, title?: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_title: title || document.title,
      page_location: url,
    });
  }
};

// Track custom events
export const trackEvent = (
  eventName: string,
  parameters?: Record<string, unknown>
) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, {
      event_category: parameters?.category || 'engagement',
      event_label: parameters?.label,
      value: parameters?.value,
      ...parameters,
    });
  }
};

// Predefined event tracking functions
export const analytics = {
  // Contact form events
  trackContactFormStart: () => {
    trackEvent('form_start', {
      category: 'contact',
      label: 'contact_form',
    });
  },

  trackContactFormSubmit: (success: boolean) => {
    trackEvent('form_submit', {
      category: 'contact',
      label: 'contact_form',
      success: success,
    });
  },

  // Solution page events
  trackSolutionView: (solutionName: string, category: string) => {
    trackEvent('view_item', {
      category: 'solutions',
      item_name: solutionName,
      item_category: category,
    });
  },

  trackSolutionCTAClick: (solutionName: string, ctaType: 'contact_sales' | 'learn_more') => {
    trackEvent('select_content', {
      category: 'solutions',
      content_type: 'cta_button',
      item_name: solutionName,
      cta_type: ctaType,
    });
  },

  // Chat widget events
  trackChatStart: () => {
    trackEvent('chat_start', {
      category: 'engagement',
      label: 'tuxedo_chat',
    });
  },

  trackChatMessage: (messageType: 'user' | 'bot') => {
    trackEvent('chat_message', {
      category: 'engagement',
      label: 'tuxedo_chat',
      message_type: messageType,
    });
  },

  trackChatEscalation: (reason?: string) => {
    trackEvent('chat_escalation', {
      category: 'engagement',
      label: 'human_handoff',
      escalation_reason: reason || 'user_requested',
    });
  },

  // Navigation events
  trackNavigation: (destination: string, source?: string) => {
    trackEvent('page_navigation', {
      category: 'navigation',
      destination: destination,
      source: source || 'unknown',
    });
  },

  // Download events
  trackDownload: (fileName: string, fileType: string) => {
    trackEvent('file_download', {
      category: 'downloads',
      file_name: fileName,
      file_type: fileType,
    });
  },

  // Search events
  trackSearch: (searchTerm: string, resultsCount: number) => {
    trackEvent('search', {
      category: 'search',
      search_term: searchTerm,
      results_count: resultsCount,
    });
  },

  // Newsletter signup
  trackNewsletterSignup: (source: string) => {
    trackEvent('sign_up', {
      category: 'engagement',
      method: 'newsletter',
      source: source,
    });
  },

  // Demo booking
  trackDemoBooking: (source: string) => {
    trackEvent('generate_lead', {
      category: 'conversion',
      lead_type: 'demo_booking',
      source: source,
    });
  },

  // Scroll tracking
  trackScrollDepth: (percentage: number) => {
    trackEvent('scroll', {
      category: 'engagement',
      scroll_depth: percentage,
    });
  },

  // Time on page tracking
  trackTimeOnPage: (timeInSeconds: number, pagePath: string) => {
    trackEvent('timing_complete', {
      category: 'engagement',
      name: 'time_on_page',
      value: timeInSeconds,
      page_path: pagePath,
    });
  },

  // Error tracking
  trackError: (errorMessage: string, errorType: string, page: string) => {
    trackEvent('exception', {
      category: 'errors',
      description: errorMessage,
      error_type: errorType,
      page: page,
      fatal: false,
    });
  },

  // Performance tracking
  trackPerformance: (metricName: string, value: number, unit: string) => {
    trackEvent('timing_complete', {
      category: 'performance',
      name: metricName,
      value: value,
      unit: unit,
    });
  },
};

// Hook for tracking page views in Next.js
export const usePageTracking = () => {
  if (typeof window !== 'undefined') {
    const handleRouteChange = (url: string) => {
      trackPageView(url);
    };

    return handleRouteChange;
  }
  return null;
};

// Scroll depth tracking utility
export const initScrollTracking = () => {
  if (typeof window === 'undefined') return;

  let maxScroll = 0;
  const milestones = [25, 50, 75, 90, 100];
  const tracked = new Set<number>();

  const handleScroll = () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = Math.round((scrollTop / docHeight) * 100);

    if (scrollPercent > maxScroll) {
      maxScroll = scrollPercent;
      
      milestones.forEach(milestone => {
        if (scrollPercent >= milestone && !tracked.has(milestone)) {
          tracked.add(milestone);
          analytics.trackScrollDepth(milestone);
        }
      });
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  
  return () => {
    window.removeEventListener('scroll', handleScroll);
  };
};

// Time on page tracking utility
export const initTimeTracking = () => {
  if (typeof window === 'undefined') return;

  const startTime = Date.now();
  const pagePath = window.location.pathname;

  const handleBeforeUnload = () => {
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    if (timeSpent > 10) { // Only track if user spent more than 10 seconds
      analytics.trackTimeOnPage(timeSpent, pagePath);
    }
  };

  window.addEventListener('beforeunload', handleBeforeUnload);
  
  return () => {
    window.removeEventListener('beforeunload', handleBeforeUnload);
  };
};

// Error boundary tracking
export const trackErrorBoundary = (error: Error) => {
  analytics.trackError(
    error.message,
    'react_error_boundary',
    window.location.pathname
  );
};

// Performance observer for Core Web Vitals
export const initPerformanceTracking = () => {
  if (typeof window === 'undefined' || !('PerformanceObserver' in window)) return;

  // Track Largest Contentful Paint (LCP)
  const lcpObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1];
    analytics.trackPerformance('LCP', Math.round(lastEntry.startTime), 'ms');
  });

  try {
    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
  } catch {
    // LCP not supported
  }

  // Track First Input Delay (FID)
  const fidObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    entries.forEach((entry) => {
      const fidEntry = entry as PerformanceEventTiming;
      analytics.trackPerformance('FID', Math.round(fidEntry.processingStart - fidEntry.startTime), 'ms');
    });
  });

  try {
    fidObserver.observe({ entryTypes: ['first-input'] });
  } catch {
    // FID not supported
  }

  // Track Cumulative Layout Shift (CLS)
  let clsValue = 0;
  const clsObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    entries.forEach((entry) => {
      const clsEntry = entry as any;
      if (!clsEntry.hadRecentInput) {
        clsValue += clsEntry.value;
      }
    });
  });

  try {
    clsObserver.observe({ entryTypes: ['layout-shift'] });
  } catch {
    // CLS not supported
  }

  // Send CLS value when page is hidden
  const sendCLS = () => {
    if (clsValue > 0) {
      analytics.trackPerformance('CLS', Math.round(clsValue * 1000) / 1000, 'score');
    }
  };

  window.addEventListener('beforeunload', sendCLS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      sendCLS();
    }
  });
};