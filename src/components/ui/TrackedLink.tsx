'use client';

import Link from 'next/link';
import { analytics } from '@/lib/analytics';

interface TrackedLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  trackingData?: {
    solutionName?: string;
    ctaType?: 'contact_sales' | 'learn_more';
    category?: string;
  };
  [key: string]: unknown;
}

export default function TrackedLink({ 
  href, 
  children, 
  className, 
  trackingData,
  ...props 
}: TrackedLinkProps) {
  const handleClick = () => {
    if (trackingData?.solutionName && trackingData?.ctaType) {
      analytics.trackSolutionCTAClick(trackingData.solutionName, trackingData.ctaType);
    }
    
    // Track general navigation
    analytics.trackNavigation(href, window.location.pathname);
  };

  return (
    <Link 
      href={href} 
      className={className}
      onClick={handleClick}
      {...props}
    >
      {children}
    </Link>
  );
}