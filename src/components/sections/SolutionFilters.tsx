'use client';

import { motion } from 'framer-motion';
import { Filter, X, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface SolutionFiltersProps {
  categories: string[];
  industries: string[];
  activeCategory: string;
  activeIndustry: string;
  setActiveCategory: (category: string) => void;
  setActiveIndustry: (industry: string) => void;
}

export default function SolutionFilters({
  categories,
  industries,
  activeCategory,
  activeIndustry,
  setActiveCategory,
  setActiveIndustry,
}: SolutionFiltersProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCategories, setFilteredCategories] = useState(categories);
  const [filteredIndustries, setFilteredIndustries] = useState(industries);
  const [categoryExpanded, setCategoryExpanded] = useState(true);
  const [industryExpanded, setIndustryExpanded] = useState(true);
  const filterRef = useRef<HTMLDivElement>(null);

  // Handle search filtering
  useEffect(() => {
    if (searchTerm) {
      setFilteredCategories(
        categories.filter(category => 
          category.toLowerCase().includes(searchTerm.toLowerCase()) || category === 'All'
        )
      );
      setFilteredIndustries(
        industries.filter(industry => 
          industry.toLowerCase().includes(searchTerm.toLowerCase()) || industry === 'All'
        )
      );
    } else {
      setFilteredCategories(categories);
      setFilteredIndustries(industries);
    }
  }, [searchTerm, categories, industries]);

  // Close mobile filters when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setMobileFiltersOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle reset filters
  const handleResetFilters = () => {
    setActiveCategory('All');
    setActiveIndustry('All');
    setSearchTerm('');
  };

  // Count active filters
  const activeFiltersCount = 
    (activeCategory !== 'All' ? 1 : 0) + 
    (activeIndustry !== 'All' ? 1 : 0);

  return (
    <motion.div
      ref={filterRef}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-md p-6 sticky top-24"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          Filters
          {activeFiltersCount > 0 && (
            <span className="ml-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </h2>
        <button 
          onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
          className="lg:hidden flex items-center text-gray-600 hover:text-blue-600"
          aria-expanded={mobileFiltersOpen}
          aria-controls="filter-panel"
        >
          <Filter className="h-5 w-5 mr-1" />
          {mobileFiltersOpen ? 'Hide' : 'Show'}
        </button>
      </div>

      <div 
        id="filter-panel"
        className={cn(
          "flex flex-col space-y-6",
          mobileFiltersOpen ? 'block' : 'hidden lg:block'
        )}
      >
        {/* Search Filter */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search filters..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            aria-label="Search filters"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              aria-label="Clear search"
            >
              <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div>
          <button 
            onClick={() => setCategoryExpanded(!categoryExpanded)}
            className="flex items-center justify-between w-full text-sm font-medium text-gray-900 mb-3"
            aria-expanded={categoryExpanded}
            aria-controls="category-list"
          >
            <span>Category</span>
            {categoryExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          
          {categoryExpanded && (
            <div id="category-list" className="space-y-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
              {filteredCategories.length === 0 ? (
                <p className="text-sm text-gray-500 italic">No matching categories</p>
              ) : (
                filteredCategories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                      activeCategory === category
                        ? "bg-blue-100 text-blue-700 font-medium"
                        : "text-gray-600 hover:bg-gray-100"
                    )}
                    aria-pressed={activeCategory === category}
                  >
                    {category}
                    {activeCategory === category && category !== 'All' && (
                      <span className="float-right">
                        <X className="h-4 w-4 inline" />
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Industry Filter */}
        <div>
          <button 
            onClick={() => setIndustryExpanded(!industryExpanded)}
            className="flex items-center justify-between w-full text-sm font-medium text-gray-900 mb-3"
            aria-expanded={industryExpanded}
            aria-controls="industry-list"
          >
            <span>Industry</span>
            {industryExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          
          {industryExpanded && (
            <div id="industry-list" className="space-y-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
              {filteredIndustries.length === 0 ? (
                <p className="text-sm text-gray-500 italic">No matching industries</p>
              ) : (
                filteredIndustries.map((industry) => (
                  <button
                    key={industry}
                    onClick={() => setActiveIndustry(industry)}
                    className={cn(
                      "block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                      activeIndustry === industry
                        ? "bg-blue-100 text-blue-700 font-medium"
                        : "text-gray-600 hover:bg-gray-100"
                    )}
                    aria-pressed={activeIndustry === industry}
                  >
                    {industry}
                    {activeIndustry === industry && industry !== 'All' && (
                      <span className="float-right">
                        <X className="h-4 w-4 inline" />
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Reset Filters */}
        {(activeCategory !== 'All' || activeIndustry !== 'All' || searchTerm) && (
          <button
            onClick={handleResetFilters}
            className="flex items-center justify-center w-full py-2 px-4 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors"
            aria-label="Reset all filters"
          >
            <X className="h-4 w-4 mr-2" />
            Reset all filters
          </button>
        )}
      </div>
    </motion.div>
  );
}