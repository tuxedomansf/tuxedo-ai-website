export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        {/* Logo skeleton */}
        <div className="w-16 h-16 mx-auto mb-8 bg-blue-200 rounded-lg animate-pulse"></div>
        
        {/* Loading spinner */}
        <div className="relative">
          <div className="w-12 h-12 mx-auto border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-12 h-12 mx-auto border-4 border-transparent border-r-blue-400 rounded-full animate-spin animation-delay-150"></div>
        </div>
        
        {/* Loading text */}
        <p className="mt-6 text-gray-600 font-medium">Loading Tuxedo AI...</p>
        
        {/* Progress bar */}
        <div className="mt-4 w-64 mx-auto bg-gray-200 rounded-full h-2">
          <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
        </div>
        
        {/* Content skeleton */}
        <div className="mt-12 max-w-md mx-auto space-y-4">
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}