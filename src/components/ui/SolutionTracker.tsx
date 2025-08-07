'use client';

import { useEffect } from 'react';
import { analytics } from '@/lib/analytics';

interface SolutionTrackerProps {
  solutionName: string;
  category: string;
}

export default function SolutionTracker({ solutionName, category }: SolutionTrackerProps) {
  useEffect(() => {
    analytics.trackSolutionView(solutionName, category);
  }, [solutionName, category]);

  return null; // This component doesn't render anything
}