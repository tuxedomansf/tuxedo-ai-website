'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { 
  initScrollTracking, 
  initTimeTracking, 
  initPerformanceTracking,
  trackPageView 
} from '@/lib/analytics';

export default function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    // Initialize tracking utilities
    const cleanupScroll = initScrollTracking();
    const cleanupTime = initTimeTracking();
    initPerformanceTracking();

    return () => {
      if (cleanupScroll) cleanupScroll();
      if (cleanupTime) cleanupTime();
    };
  }, []);

  useEffect(() => {
    // Track page views on route changes
    trackPageView(window.location.href);
  }, [pathname]);

  return <>{children}</>;
}