'use client';

interface SkipLinksProps {
  className?: string;
}

export default function SkipLinks({ className = '' }: SkipLinksProps) {
  return (
    <div className={`sr-only focus-within:not-sr-only ${className}`}>
      <a
        href="#main-content"
        className="absolute top-4 left-4 z-[9999] bg-blue-600 text-white px-4 py-2 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
      >
        Skip to main content
      </a>
      <a
        href="#navigation"
        className="absolute top-4 left-32 z-[9999] bg-blue-600 text-white px-4 py-2 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
      >
        Skip to navigation
      </a>
      <a
        href="#footer"
        className="absolute top-4 left-60 z-[9999] bg-blue-600 text-white px-4 py-2 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
      >
        Skip to footer
      </a>
    </div>
  );
}