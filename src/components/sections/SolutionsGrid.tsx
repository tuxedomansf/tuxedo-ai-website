'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Solution } from '@/types';
import { ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';

interface SolutionsGridProps {
  solutions: Solution[];
}

export default function SolutionsGrid({ solutions }: SolutionsGridProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [displayedSolutions, setDisplayedSolutions] = useState<Solution[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Simulate loading state for better UX
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setDisplayedSolutions(solutions);
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [solutions]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-600">Loading solutions...</p>
      </div>
    );
  }

  // Empty state
  if (displayedSolutions.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12 bg-white rounded-2xl shadow-md"
      >
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 text-lg font-medium">No solutions match your current filters.</p>
        <p className="text-gray-500 mt-2">Try adjusting your filter criteria or search terms.</p>
      </motion.div>
    );
  }

  return (
    <div>
      {/* View mode toggle and results count */}
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600">
          <span className="font-medium text-gray-900">{displayedSolutions.length}</span> solutions found
        </p>
        <div className="flex space-x-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
            aria-label="List view"
            aria-pressed={viewMode === 'list'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <AnimatePresence>
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {displayedSolutions.map((solution) => (
              <motion.div
                key={solution.id}
                variants={itemVariants}
                layout
                className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-200"
              >
                <div className="relative h-48 w-full">
                  <Image
                    src={solution.image}
                    alt={solution.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute top-4 right-4 bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded-full">
                    {solution.category}
                  </div>
                  {solution.featured && (
                    <div className="absolute top-4 left-4 bg-amber-500 text-white text-xs font-medium px-2 py-1 rounded-full">
                      Featured
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{solution.title}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-3">{solution.problemStatement}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {solution.industry.map((ind) => (
                      <span
                        key={ind}
                        className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full"
                      >
                        {ind}
                      </span>
                    ))}
                  </div>
                  <div className="flex justify-between items-center">
                    <Link
                      href={`/solutions/${solution.slug}`}
                      className="inline-flex items-center text-blue-600 font-medium hover:text-blue-800 transition-colors"
                    >
                      View solution <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                    <div className="flex items-center">
                      {solution.kpis.length > 0 && (
                        <span className="text-xs text-gray-500">{solution.kpis.length} KPIs</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <AnimatePresence>
          <motion.div 
            className="flex flex-col space-y-4"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {displayedSolutions.map((solution) => (
              <motion.div
                key={solution.id}
                variants={itemVariants}
                layout
                className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-200 flex flex-col md:flex-row"
              >
                <div className="relative h-48 md:h-auto md:w-1/3">
                  <Image
                    src={solution.image}
                    alt={solution.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute top-4 right-4 bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded-full">
                    {solution.category}
                  </div>
                  {solution.featured && (
                    <div className="absolute top-4 left-4 bg-amber-500 text-white text-xs font-medium px-2 py-1 rounded-full">
                      Featured
                    </div>
                  )}
                </div>
                <div className="p-6 md:w-2/3 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{solution.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">{solution.problemStatement}</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {solution.industry.map((ind) => (
                        <span
                          key={ind}
                          className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full"
                        >
                          {ind}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <Link
                      href={`/solutions/${solution.slug}`}
                      className="inline-flex items-center text-blue-600 font-medium hover:text-blue-800 transition-colors"
                    >
                      View solution <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                    <div className="flex items-center">
                      {solution.kpis.length > 0 && (
                        <span className="text-xs text-gray-500">{solution.kpis.length} KPIs</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}