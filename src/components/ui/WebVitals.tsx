'use client';

import { useEffect } from 'react';
import { performanceMonitor } from '@/lib/monitoring';

export default function WebVitals() {
  useEffect(() => {
    // Only run in browser
    if (typeof window === 'undefined') return;

    // Import web-vitals dynamically to avoid SSR issues
    import('web-vitals').then(({ onCLS, onINP, onFCP, onLCP, onTTFB }) => {
      onCLS((metric) => performanceMonitor.trackWebVital(metric));
      onINP((metric) => performanceMonitor.trackWebVital(metric)); // INP replaced FID
      onFCP((metric) => performanceMonitor.trackWebVital(metric));
      onLCP((metric) => performanceMonitor.trackWebVital(metric));
      onTTFB((metric) => performanceMonitor.trackWebVital(metric));
    }).catch((error) => {
      console.warn('Failed to load web-vitals:', error);
    });
  }, []);

  // This component doesn't render anything
  return null;
}