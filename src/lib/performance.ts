// Performance monitoring utilities

export interface PerformanceMetrics {
  fcp?: number; // First Contentful Paint
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay
  cls?: number; // Cumulative Layout Shift
  ttfb?: number; // Time to First Byte
}

// Web Vitals measurement
export function measureWebVitals(metric: { name: string; value: number; id: string }) {
  const { name, value, id } = metric;
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Web Vitals] ${name}: ${value} (${id})`);
  }
  
  // Send to analytics in production
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', name, {
      event_category: 'Web Vitals',
      value: Math.round(name === 'CLS' ? value * 1000 : value),
      event_label: id,
      non_interaction: true,
    });
  }
}

// Performance observer for custom metrics
export function observePerformance() {
  if (typeof window === 'undefined') return;
  
  // Observe navigation timing
  if ('performance' in window && 'getEntriesByType' in window.performance) {
    const navigationEntries = window.performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    
    if (navigationEntries.length > 0) {
      const navigation = navigationEntries[0];
      
      const metrics = {
        dns: navigation.domainLookupEnd - navigation.domainLookupStart,
        tcp: navigation.connectEnd - navigation.connectStart,
        ttfb: navigation.responseStart - navigation.requestStart,
        download: navigation.responseEnd - navigation.responseStart,
        domInteractive: navigation.domInteractive - navigation.fetchStart,
        domComplete: navigation.domComplete - navigation.fetchStart,
        loadComplete: navigation.loadEventEnd - navigation.fetchStart,
      };
      
      console.log('[Performance Metrics]', metrics);
      
      // Send to analytics
      if ((window as any).gtag) {
        Object.entries(metrics).forEach(([key, value]) => {
          (window as any).gtag('event', 'timing_complete', {
            name: key,
            value: Math.round(value),
          });
        });
      }
    }
  }
  
  // Observe resource timing
  if ('PerformanceObserver' in window) {
    try {
      const resourceObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (entry.duration > 1000) { // Log slow resources (>1s)
            console.warn(`[Slow Resource] ${entry.name}: ${Math.round(entry.duration)}ms`);
          }
        });
      });
      
      resourceObserver.observe({ entryTypes: ['resource'] });
    } catch {
      console.warn('Performance Observer not supported');
    }
  }
}

// Preload critical resources
export function preloadCriticalResources() {
  if (typeof window === 'undefined') return;
  
  const criticalResources = [
    '/images/hero-bg.jpg',
    '/images/logo.png',
  ];
  
  criticalResources.forEach((resource) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = resource.endsWith('.jpg') || resource.endsWith('.png') ? 'image' : 'fetch';
    link.href = resource;
    document.head.appendChild(link);
  });
}

// Lazy load images with intersection observer
export function lazyLoadImages() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
  
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement;
        const src = img.dataset.src;
        
        if (src) {
          img.src = src;
          img.removeAttribute('data-src');
          observer.unobserve(img);
        }
      }
    });
  });
  
  document.querySelectorAll('img[data-src]').forEach((img) => {
    imageObserver.observe(img);
  });
}

// Bundle size analyzer (development only)
export function analyzeBundleSize() {
  if (process.env.NODE_ENV !== 'development' || typeof window === 'undefined') return;
  
  // Estimate bundle size from loaded scripts
  const scripts = Array.from(document.querySelectorAll('script[src]'));
  let totalSize = 0;
  
  scripts.forEach(async (script) => {
    const src = (script as HTMLScriptElement).src;
    if (src.includes('_next/static')) {
      try {
        const response = await fetch(src, { method: 'HEAD' });
        const size = parseInt(response.headers.get('content-length') || '0');
        totalSize += size;
        console.log(`[Bundle] ${src.split('/').pop()}: ${(size / 1024).toFixed(2)}KB`);
      } catch (error) {
        console.warn('Could not fetch bundle size for:', src);
      }
    }
  });
  
  setTimeout(() => {
    console.log(`[Bundle] Total estimated size: ${(totalSize / 1024).toFixed(2)}KB`);
  }, 1000);
}

// Memory usage monitoring
export function monitorMemoryUsage() {
  if (typeof window === 'undefined' || !('performance' in window)) return;
  
  const memory = (window.performance as any).memory;
  if (memory) {
    const usage = {
      used: Math.round(memory.usedJSHeapSize / 1048576), // MB
      total: Math.round(memory.totalJSHeapSize / 1048576), // MB
      limit: Math.round(memory.jsHeapSizeLimit / 1048576), // MB
    };
    
    console.log('[Memory Usage]', usage);
    
    // Warn if memory usage is high
    if (usage.used / usage.limit > 0.8) {
      console.warn('High memory usage detected:', usage);
    }
  }
}

// Initialize performance monitoring
export function initPerformanceMonitoring() {
  if (typeof window === 'undefined') return;
  
  // Wait for page load
  window.addEventListener('load', () => {
    observePerformance();
    preloadCriticalResources();
    lazyLoadImages();
    
    if (process.env.NODE_ENV === 'development') {
      analyzeBundleSize();
      
      // Monitor memory usage every 30 seconds in development
      setInterval(monitorMemoryUsage, 30000);
    }
  });
}