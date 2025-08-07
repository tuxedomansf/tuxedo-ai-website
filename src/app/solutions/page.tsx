'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { solutions } from '@/data/solutions';
import { Solution } from '@/types';
import SolutionsGrid from '@/components/sections/SolutionsGrid';
import SolutionFilters from '@/components/sections/SolutionFilters';
import { motion } from 'framer-motion';
import { Search, Filter, X } from 'lucide-react';
import { debounce } from 'lodash';

export default function SolutionsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Get initial filter values from URL parameters
  const initialCategory = searchParams.get('category') || 'All';
  const initialIndustry = searchParams.get('industry') || 'All';
  const initialSearch = searchParams.get('search') || '';
  
  const [filteredSolutions, setFilteredSolutions] = useState<Solution[]>(solutions);
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [activeIndustry, setActiveIndustry] = useState<string>(initialIndustry);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [isFiltersOpen, setIsFiltersOpen] = useState<boolean>(false);


  // Extract unique categories and industries for filters
  const categories = ['All', ...Array.from(new Set(solutions.map(solution => solution.category)))];
  const industries = ['All', ...Array.from(new Set(solutions.flatMap(solution => solution.industry)))];

  // Update URL when filters change
  const updateUrlParams = useCallback((category: string, industry: string, search: string) => {
    const params = new URLSearchParams();
    
    if (category !== 'All') {
      params.set('category', category);
    }
    
    if (industry !== 'All') {
      params.set('industry', industry);
    }
    
    if (search) {
      params.set('search', search);
    }
    
    const queryString = params.toString();
    router.push(queryString ? `?${queryString}` : '/solutions');
  }, [router]);

  // Handle category change
  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    updateUrlParams(category, activeIndustry, searchQuery);
  };

  // Handle industry change
  const handleIndustryChange = (industry: string) => {
    setActiveIndustry(industry);
    updateUrlParams(activeCategory, industry, searchQuery);
  };

  // Handle search change with debounce
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      updateUrlParams(activeCategory, activeIndustry, value);
    }, 500),
    [activeCategory, activeIndustry, updateUrlParams]
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    debouncedSearch(value);
  };

  // Reset all filters
  const resetFilters = () => {
    setActiveCategory('All');
    setActiveIndustry('All');
    setSearchQuery('');
    updateUrlParams('All', 'All', '');
  };

  // Filter solutions based on selected category, industry, and search query
  useEffect(() => {
    // Simulate API call delay
    const timer = setTimeout(() => {
      let filtered = [...solutions];
      
      if (activeCategory !== 'All') {
        filtered = filtered.filter(solution => solution.category === activeCategory);
      }
      
      if (activeIndustry !== 'All') {
        filtered = filtered.filter(solution => solution.industry.includes(activeIndustry));
      }
      
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(solution => 
          solution.title.toLowerCase().includes(query) || 
          solution.problemStatement.toLowerCase().includes(query) ||
          solution.approach.toLowerCase().includes(query) ||
          solution.benefits.some(benefit => benefit.toLowerCase().includes(query)) ||
          solution.industry.some(ind => ind.toLowerCase().includes(query))
        );
      }
      
      setFilteredSolutions(filtered);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [activeCategory, activeIndustry, searchQuery]);

  // Count active filters
  const activeFiltersCount = 
    (activeCategory !== 'All' ? 1 : 0) + 
    (activeIndustry !== 'All' ? 1 : 0) + 
    (searchQuery ? 1 : 0);

  return (
    <main className="min-h-screen">
      <section className="bg-gradient-to-b from-blue-50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              AI Solutions for Business
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover how our AI solutions can transform your business operations,
              increase efficiency, and drive measurable results.
            </p>
          </motion.div>

          {/* Search bar */}
          <div className="mb-8">
            <div className="relative max-w-2xl mx-auto">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search solutions by name, industry, or benefits..."
                className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                aria-label="Search solutions"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    updateUrlParams(activeCategory, activeIndustry, '');
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  aria-label="Clear search"
                >
                  <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>
          </div>

          {/* Mobile filter toggle */}
          <div className="lg:hidden mb-6">
            <button
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
              className="flex items-center justify-center w-full py-3 bg-white border border-gray-300 rounded-2xl shadow-sm text-gray-700 hover:bg-gray-50"
            >
              <Filter className="h-5 w-5 mr-2" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="ml-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters sidebar - hidden on mobile unless toggled */}
            <div className={`lg:w-1/4 ${isFiltersOpen ? 'block' : 'hidden lg:block'}`}>
              <SolutionFilters 
                categories={categories}
                industries={industries}
                activeCategory={activeCategory}
                activeIndustry={activeIndustry}
                setActiveCategory={handleCategoryChange}
                setActiveIndustry={handleIndustryChange}
              />
            </div>
            
            {/* Solutions grid */}
            <div className="lg:w-3/4">
              {/* Active filters display */}
              {activeFiltersCount > 0 && (
                <div className="mb-6 flex flex-wrap gap-2 items-center">
                  <span className="text-sm text-gray-600">Active filters:</span>
                  
                  {activeCategory !== 'All' && (
                    <button
                      onClick={() => handleCategoryChange('All')}
                      className="inline-flex items-center bg-blue-50 text-blue-700 text-sm px-3 py-1 rounded-full hover:bg-blue-100"
                    >
                      Category: {activeCategory}
                      <X className="h-4 w-4 ml-1" />
                    </button>
                  )}
                  
                  {activeIndustry !== 'All' && (
                    <button
                      onClick={() => handleIndustryChange('All')}
                      className="inline-flex items-center bg-blue-50 text-blue-700 text-sm px-3 py-1 rounded-full hover:bg-blue-100"
                    >
                      Industry: {activeIndustry}
                      <X className="h-4 w-4 ml-1" />
                    </button>
                  )}
                  
                  {searchQuery && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        updateUrlParams(activeCategory, activeIndustry, '');
                      }}
                      className="inline-flex items-center bg-blue-50 text-blue-700 text-sm px-3 py-1 rounded-full hover:bg-blue-100"
                    >
                      Search: {searchQuery}
                      <X className="h-4 w-4 ml-1" />
                    </button>
                  )}
                  
                  <button
                    onClick={resetFilters}
                    className="text-sm text-gray-600 hover:text-blue-600 ml-auto"
                  >
                    Clear all
                  </button>
                </div>
              )}
              
              <SolutionsGrid solutions={filteredSolutions} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}