'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView, useAnimation } from 'framer-motion';
import { 
  Rocket, 
  Target, 
  TrendingUp, 
  Award, 
  Globe, 
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Trophy,
  Medal,
  Star,
  Grid,
  SlidersHorizontal
} from 'lucide-react';
import { timelineMilestones } from '@/data/timeline';

const iconMap = {
  rocket: Rocket,
  target: Target,
  'trending-up': TrendingUp,
  award: Award,
  globe: Globe,
  'shield-check': ShieldCheck,
};

const typeColors = {
  founding: 'from-purple-500 to-pink-500',
  milestone: 'from-blue-500 to-cyan-500',
  award: 'from-yellow-500 to-orange-500',
  expansion: 'from-green-500 to-emerald-500',
};

// Award icon mapping for enhanced award display
const awardIconMap = {
  'AI Innovation Award': Trophy,
  'AI Ethics Certification': Medal,
  default: Star
};

export default function Timeline() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [direction, setDirection] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [viewMode, setViewMode] = useState<'slider' | 'grid'>('slider');
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-100px" });
  const activeMilestone = timelineMilestones[activeIndex];
  const controls = useAnimation();

  // Animate section when it comes into view
  useEffect(() => {
    if (isInView) {
      controls.start("visible");
    }
  }, [controls, isInView]);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying || !isInView || isHovering) return;

    const interval = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % timelineMilestones.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, isInView, isHovering]);

  const nextMilestone = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % timelineMilestones.length);
  };

  const prevMilestone = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + timelineMilestones.length) % timelineMilestones.length);
  };

  const handleMilestoneClick = (index: number) => {
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  const toggleAutoPlay = () => {
    setIsAutoPlaying(!isAutoPlaying);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleMilestoneClick(index);
    }
  };

  // Enhanced keyboard navigation for the entire timeline
  const handleTimelineKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        if (activeIndex > 0) {
          prevMilestone();
        }
        break;
      case 'ArrowRight':
        e.preventDefault();
        if (activeIndex < timelineMilestones.length - 1) {
          nextMilestone();
        }
        break;
      case 'Home':
        e.preventDefault();
        setDirection(-1);
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setDirection(1);
        setActiveIndex(timelineMilestones.length - 1);
        break;
      case ' ':
        e.preventDefault();
        toggleAutoPlay();
        break;
    }
  };

  const IconComponent = iconMap[activeMilestone.icon as keyof typeof iconMap] || Rocket;
  
  // Get appropriate award icon based on title
  const getAwardIcon = () => {
    if (activeMilestone.type === 'award') {
      const AwardIcon = activeMilestone.title in awardIconMap 
        ? awardIconMap[activeMilestone.title as keyof typeof awardIconMap] 
        : awardIconMap.default;
      return <AwardIcon className="w-6 h-6 text-yellow-400" />;
    }
    return null;
  };

  // Animation variants for slide transitions
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.8,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.8,
    }),
  };

  // Section animation variants
  const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        staggerChildren: 0.2
      }
    }
  };

  // Child animation variants
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  return (
    <section 
      ref={sectionRef} 
      className="py-16 lg:py-24 bg-gradient-to-br from-gray-50 to-blue-50 overflow-hidden"
      onKeyDown={handleTimelineKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Company timeline with interactive milestones"
    >
      <motion.div 
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        initial="hidden"
        animate={controls}
        variants={sectionVariants}
      >
        {/* Header */}
        <motion.div
          variants={itemVariants}
          className="text-center mb-16"
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
            Our <span className="text-blue-600">Journey</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            From a startup vision to an industry leader, explore the key milestones 
            that have shaped Tuxedo AI&apos;s growth and success.
          </p>
        </motion.div>

        {/* Enhanced Interactive Timeline Navigation with Slider */}
        <motion.div 
          className="mb-12"
          variants={itemVariants}
        >
          {/* Main Navigation Controls */}
          <div className="flex justify-center items-center space-x-6 mb-8">
            <motion.button
              onClick={prevMilestone}
              className="p-3 rounded-full bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Previous milestone"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              disabled={activeIndex === 0}
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </motion.button>
            
            {/* Enhanced Milestone Slider with Visual Timeline */}
            <div className="relative flex items-center space-x-3 bg-white rounded-full px-6 py-3 shadow-lg">
              {/* Timeline Line */}
              <div className="absolute top-1/2 left-6 right-6 h-0.5 bg-gray-200 -translate-y-1/2">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((activeIndex + 1) / timelineMilestones.length) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
              </div>
              
              {/* Milestone Dots */}
              {timelineMilestones.map((milestone, index) => (
                <motion.button
                  key={milestone.id}
                  onClick={() => handleMilestoneClick(index)}
                  className={`relative z-10 w-4 h-4 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    index === activeIndex 
                      ? 'bg-blue-600 scale-150 shadow-lg' 
                      : index <= activeIndex
                      ? 'bg-blue-400 hover:bg-blue-500'
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to ${milestone.title} (${milestone.year})`}
                  whileHover={{ scale: index === activeIndex ? 1.5 : 1.3 }}
                  whileTap={{ scale: 1.1 }}
                >
                  {/* Award indicator */}
                  {milestone.type === 'award' && (
                    <motion.div
                      className="absolute -top-2 -right-1"
                      initial={{ scale: 0, rotate: -45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.2, type: "spring" }}
                    >
                      <Trophy className="w-3 h-3 text-yellow-500" />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>

            <motion.button
              onClick={nextMilestone}
              className="p-3 rounded-full bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next milestone"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              disabled={activeIndex === timelineMilestones.length - 1}
            >
              <ChevronRight className="w-6 h-6 text-gray-600" />
            </motion.button>
          </div>

          {/* Year indicators with enhanced interactivity and awards display */}
          <div 
            className="flex justify-center space-x-2 md:space-x-4 overflow-x-auto pb-4 scrollbar-hide"
            ref={timelineRef}
          >
            {timelineMilestones.map((milestone, index) => (
              <motion.button
                key={milestone.id}
                onClick={() => handleMilestoneClick(index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={`relative flex-shrink-0 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  index === activeIndex
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105'
                    : 'bg-white text-gray-600 hover:bg-gray-50 shadow hover:shadow-md'
                }`}
                whileHover={{ 
                  scale: index === activeIndex ? 1.05 : 1.02,
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" 
                }}
                whileTap={{ scale: 0.98 }}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                tabIndex={0}
              >
                <div className="flex flex-col items-center space-y-1">
                  <div className="flex items-center space-x-1">
                    {milestone.type === 'award' && (
                      <motion.div
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 0.1, type: "spring" }}
                      >
                        <Trophy className={`w-4 h-4 ${index === activeIndex ? 'text-yellow-300' : 'text-yellow-500'}`} />
                      </motion.div>
                    )}
                    <span className="font-bold">{milestone.year}</span>
                  </div>
                  <span className={`text-xs ${index === activeIndex ? 'text-blue-100' : 'text-gray-500'} truncate max-w-20`}>
                    {milestone.type.charAt(0).toUpperCase() + milestone.type.slice(1)}
                  </span>
                </div>
                
                {/* Active indicator */}
                {index === activeIndex && (
                  <motion.div
                    className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-white rounded-full"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 }}
                  />
                )}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Active Milestone Display with enhanced animations */}
        <motion.div 
          className="relative overflow-hidden"
          variants={itemVariants}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.3 },
                scale: { duration: 0.3 }
              }}
              className="bg-white rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="grid lg:grid-cols-2 gap-0">
                {/* Content */}
                <div className="p-8 lg:p-12">
                  <div className="flex items-center mb-6">
                    <motion.div 
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${typeColors[activeMilestone.type]} flex items-center justify-center mr-4`}
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    >
                      <IconComponent className="w-8 h-8 text-white" />
                    </motion.div>
                    <div>
                      <motion.div 
                        className="text-3xl font-bold text-gray-900"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        {activeMilestone.year}
                      </motion.div>
                      <motion.div 
                        className="text-sm text-gray-500 capitalize flex items-center"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        {activeMilestone.type.replace('-', ' ')}
                        {activeMilestone.type === 'award' && (
                          <motion.span 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5, type: "spring" }}
                            className="ml-2"
                          >
                            {getAwardIcon()}
                          </motion.span>
                        )}
                      </motion.div>
                    </div>
                  </div>
                  
                  <motion.h3 
                    className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    {activeMilestone.title}
                  </motion.h3>
                  
                  <motion.p 
                    className="text-gray-600 text-lg leading-relaxed"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    {activeMilestone.description}
                  </motion.p>

                  {/* Enhanced award display for award type milestones */}
                  {activeMilestone.type === 'award' && (
                    <motion.div
                      className="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl border border-yellow-200 flex items-center"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 }}
                    >
                      <motion.div
                        initial={{ rotate: -30, scale: 0 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
                        className="mr-4"
                      >
                        <Trophy className="w-10 h-10 text-yellow-500" />
                      </motion.div>
                      <div>
                        <h4 className="font-semibold text-gray-800">Recognition of Excellence</h4>
                        <p className="text-sm text-gray-600">This award highlights our commitment to innovation and excellence in AI solutions.</p>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Visual Element with enhanced animations */}
                <motion.div 
                  className={`bg-gradient-to-br ${typeColors[activeMilestone.type]} p-8 lg:p-12 flex items-center justify-center`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  <div className="text-center text-white">
                    <motion.div
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                      whileHover={{ 
                        scale: 1.1,
                        rotate: 5,
                        transition: { duration: 0.3 }
                      }}
                    >
                      <IconComponent className="w-24 h-24 mx-auto mb-4 opacity-80" />
                    </motion.div>
                    <motion.div 
                      className="text-6xl font-bold opacity-20"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.2 }}
                      transition={{ delay: 0.7 }}
                    >
                      {activeMilestone.year}
                    </motion.div>
                    
                    {/* Floating particles for visual enhancement */}
                    <motion.div className="absolute inset-0 pointer-events-none">
                      {[...Array(8)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-2 h-2 rounded-full bg-white opacity-30"
                          initial={{ 
                            x: Math.random() * 100 - 50, 
                            y: Math.random() * 100 - 50,
                            scale: 0
                          }}
                          animate={{ 
                            x: [Math.random() * 200 - 100, Math.random() * 200 - 100],
                            y: [Math.random() * 200 - 100, Math.random() * 200 - 100],
                            scale: [0, 1, 0],
                            opacity: [0, 0.5, 0]
                          }}
                          transition={{ 
                            repeat: Infinity, 
                            duration: 5 + Math.random() * 5,
                            delay: Math.random() * 2
                          }}
                        />
                      ))}
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Interactive Progress Bar */}
        <motion.div 
          className="mt-12"
          variants={itemVariants}
        >
          <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
            <motion.div
              className="bg-gradient-to-r from-blue-600 to-purple-600 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((activeIndex + 1) / timelineMilestones.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-500">
            <span>Start of Journey</span>
            <span>{activeIndex + 1} of {timelineMilestones.length}</span>
            <span>Present Day</span>
          </div>
        </motion.div>

        {/* View Mode Toggle */}
        <motion.div 
          className="text-center mt-8 mb-6"
          variants={itemVariants}
        >
          <div className="flex justify-center items-center space-x-4">
            <motion.button
              onClick={() => setViewMode('slider')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-l-full ${
                viewMode === 'slider' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-600'
              } shadow-lg hover:shadow-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              aria-label="Switch to slider view"
              aria-pressed={viewMode === 'slider'}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="text-sm font-medium">Slider</span>
            </motion.button>
            <motion.button
              onClick={() => setViewMode('grid')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-r-full ${
                viewMode === 'grid' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-600'
              } shadow-lg hover:shadow-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              aria-label="Switch to grid view"
              aria-pressed={viewMode === 'grid'}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Grid className="w-4 h-4" />
              <span className="text-sm font-medium">Grid</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Grid View */}
        {viewMode === 'grid' && (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
            variants={itemVariants}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {timelineMilestones.map((milestone, index) => (
              <motion.div
                key={milestone.id}
                className={`bg-white rounded-2xl shadow-lg overflow-hidden border-2 ${
                  index === activeIndex ? 'border-blue-500' : 'border-transparent'
                } hover:shadow-xl transition-all duration-300`}
                whileHover={{ y: -5, scale: 1.02 }}
                onClick={() => handleMilestoneClick(index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                tabIndex={0}
                role="button"
                aria-label={`View ${milestone.title} (${milestone.year}) milestone details`}
              >
                <div className={`h-2 bg-gradient-to-r ${typeColors[milestone.type]}`} />
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${typeColors[milestone.type]} flex items-center justify-center mr-3`}>
                        {(() => {
                          const Icon = iconMap[milestone.icon as keyof typeof iconMap] || Rocket;
                          return <Icon className="w-5 h-5 text-white" />;
                        })()}
                      </div>
                      <div>
                        <div className="text-xl font-bold text-gray-900">{milestone.year}</div>
                        <div className="text-xs text-gray-500 capitalize">{milestone.type}</div>
                      </div>
                    </div>
                    {milestone.type === 'award' && (
                      <motion.div
                        initial={{ rotate: -30, scale: 0 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ delay: 0.1, type: "spring" }}
                      >
                        <Trophy className="w-6 h-6 text-yellow-500" />
                      </motion.div>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{milestone.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-3">{milestone.description}</p>
                  
                  {milestone.type === 'award' && (
                    <div className="mt-4 p-3 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg border border-yellow-200 flex items-center">
                      <Trophy className="w-5 h-5 text-yellow-500 mr-2" />
                      <p className="text-xs text-gray-700">Recognition of Excellence</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Enhanced Auto-play controls - Only show in slider mode */}
        {viewMode === 'slider' && (
          <motion.div 
            className="text-center mt-8"
            variants={itemVariants}
          >
            <div className="flex justify-center items-center space-x-4 mb-4">
              <motion.button
                onClick={toggleAutoPlay}
                className="flex items-center space-x-2 px-4 py-2 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label={isAutoPlaying ? "Pause timeline" : "Play timeline"}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isAutoPlaying ? (
                  <Pause className="w-4 h-4 text-gray-600" />
                ) : (
                  <Play className="w-4 h-4 text-gray-600" />
                )}
                <span className="text-sm font-medium text-gray-600">
                  {isAutoPlaying ? 'Pause' : 'Play'}
                </span>
              </motion.button>
              <p className="text-sm text-gray-500">
                {isAutoPlaying ? 'Auto-advancing every 5 seconds' : 'Timeline paused'}
              </p>
            </div>
            <div className="flex flex-wrap justify-center space-x-4">
              <motion.button
                onClick={() => {
                  setDirection(-1);
                  setActiveIndex(0);
                }}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md px-2 py-1"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Start Over
              </motion.button>
              <span className="text-gray-300">|</span>
              <motion.button
                onClick={() => {
                  setDirection(1);
                  setActiveIndex(timelineMilestones.length - 1);
                }}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md px-2 py-1"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Latest Milestone
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Keyboard navigation instructions for accessibility */}
        <motion.div 
          className="text-center mt-6 text-xs text-gray-400"
          variants={itemVariants}
        >
          <p>Use keyboard arrow keys or tab to navigate between milestones</p>
        </motion.div>
      </motion.div>
    </section>
  );
}