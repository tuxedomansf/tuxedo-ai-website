'use client';

import { useState, useEffect } from 'react';
import { performanceMonitor } from '@/lib/monitoring';

interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  checks: Record<string, boolean>;
  timestamp: string;
}

interface MetricCard {
  name: string;
  value: number;
  unit: string;
  status: 'good' | 'warning' | 'error';
}

export default function MonitoringDashboard() {
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null);
  const [metrics, setMetrics] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHealthStatus = async () => {
      try {
        const response = await fetch('/api/health');
        const data = await response.json();
        setHealthStatus(data);
      } catch (error) {
        console.error('Failed to fetch health status:', error);
      }
    };

    const fetchMetrics = () => {
      const currentMetrics = performanceMonitor.getMetrics();
      setMetrics(currentMetrics);
    };

    // Initial fetch
    fetchHealthStatus();
    fetchMetrics();
    setLoading(false);

    // Set up polling
    const healthInterval = setInterval(fetchHealthStatus, 30000); // 30 seconds
    const metricsInterval = setInterval(fetchMetrics, 5000); // 5 seconds

    return () => {
      clearInterval(healthInterval);
      clearInterval(metricsInterval);
    };
  }, []);

  const getMetricStatus = (name: string, value: number): 'good' | 'warning' | 'error' => {
    switch (name) {
      case 'CLS':
        return value <= 0.1 ? 'good' : value <= 0.25 ? 'warning' : 'error';
      case 'INP':
        return value <= 200 ? 'good' : value <= 500 ? 'warning' : 'error';
      case 'FID': // Legacy support
        return value <= 100 ? 'good' : value <= 300 ? 'warning' : 'error';
      case 'LCP':
        return value <= 2500 ? 'good' : value <= 4000 ? 'warning' : 'error';
      case 'FCP':
        return value <= 1800 ? 'good' : value <= 3000 ? 'warning' : 'error';
      case 'TTFB':
        return value <= 800 ? 'good' : value <= 1800 ? 'warning' : 'error';
      default:
        return 'good';
    }
  };

  const formatMetricValue = (name: string, value: number): string => {
    switch (name) {
      case 'CLS':
        return value.toFixed(3);
      case 'INP':
      case 'FID':
      case 'LCP':
      case 'FCP':
      case 'TTFB':
        return `${Math.round(value)}ms`;
      default:
        return value.toString();
    }
  };

  const metricCards: MetricCard[] = Object.entries(metrics).map(([name, value]) => ({
    name,
    value,
    unit: name === 'CLS' ? '' : 'ms',
    status: getMetricStatus(name, value),
  }));

  if (loading) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-lg">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6">System Monitoring Dashboard</h2>
      
      {/* Health Status */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">System Health</h3>
        <div className={`p-4 rounded-lg ${
          healthStatus?.status === 'healthy' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className="font-medium">
              Overall Status: {healthStatus?.status || 'Unknown'}
            </span>
            <span className={`px-2 py-1 rounded text-sm ${
              healthStatus?.status === 'healthy'
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {healthStatus?.status === 'healthy' ? '✓ Healthy' : '✗ Issues Detected'}
            </span>
          </div>
          
          {healthStatus?.checks && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {Object.entries(healthStatus.checks).map(([check, status]) => (
                <div key={check} className="flex items-center justify-between">
                  <span className="text-sm capitalize">{check.replace('_', ' ')}</span>
                  <span className={`text-sm ${status ? 'text-green-600' : 'text-red-600'}`}>
                    {status ? '✓' : '✗'}
                  </span>
                </div>
              ))}
            </div>
          )}
          
          {healthStatus?.timestamp && (
            <div className="mt-2 text-xs text-gray-500">
              Last checked: {new Date(healthStatus.timestamp).toLocaleString()}
            </div>
          )}
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">Core Web Vitals</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {metricCards.map((metric) => (
            <div
              key={metric.name}
              className={`p-4 rounded-lg border ${
                metric.status === 'good'
                  ? 'bg-green-50 border-green-200'
                  : metric.status === 'warning'
                  ? 'bg-yellow-50 border-yellow-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="text-sm font-medium text-gray-600 mb-1">
                {metric.name}
              </div>
              <div className="text-2xl font-bold">
                {formatMetricValue(metric.name, metric.value)}
              </div>
              <div className={`text-xs mt-1 ${
                metric.status === 'good'
                  ? 'text-green-600'
                  : metric.status === 'warning'
                  ? 'text-yellow-600'
                  : 'text-red-600'
              }`}>
                {metric.status === 'good' ? 'Good' : 
                 metric.status === 'warning' ? 'Needs Improvement' : 'Poor'}
              </div>
            </div>
          ))}
        </div>
        
        {metricCards.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No performance metrics available yet. Metrics will appear as users interact with the site.
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Refresh Dashboard
          </button>
          <button
            onClick={() => {
              if (window.confirm('This will clear all cached metrics. Continue?')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
          >
            Clear Cache
          </button>
          <a
            href="/api/health"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            View Health API
          </a>
        </div>
      </div>
    </div>
  );
}