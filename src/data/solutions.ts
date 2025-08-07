import { Solution } from '@/types';

export const solutions: Solution[] = [
  {
    id: '1',
    title: 'AI-Powered Credit Scoring',
    slug: 'ai-credit-scoring',
    category: 'Finance',
    industry: ['Banking', 'Fintech', 'Lending'],
    problemStatement: 'Traditional credit scoring methods often miss qualified borrowers and approve risky loans, leading to lost revenue and increased defaults.',
    approach: 'Our machine learning models analyze hundreds of data points including transaction patterns, social signals, and behavioral indicators to create more accurate credit assessments.',
    benefits: [
      'Reduce default rates by up to 35%',
      'Increase loan approvals for qualified borrowers by 25%',
      'Process applications 10x faster than traditional methods',
      'Identify emerging risk patterns in real-time'
    ],
    kpis: ['35% reduction in defaults', '25% increase in approvals', '90% faster processing'],
    featured: true,
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop'
  },
  {
    id: '2',
    title: 'Intelligent Upselling & Cross-selling',
    slug: 'intelligent-upselling',
    category: 'Sales',
    industry: ['Retail', 'E-commerce', 'SaaS', 'Banking'],
    problemStatement: 'Generic product recommendations result in low conversion rates and missed revenue opportunities from existing customers.',
    approach: 'Advanced recommendation engines analyze customer behavior, purchase history, and preferences to deliver personalized product suggestions at optimal moments.',
    benefits: [
      'Increase average order value by 40%',
      'Boost customer lifetime value by 30%',
      'Improve recommendation click-through rates by 60%',
      'Reduce customer acquisition costs'
    ],
    kpis: ['40% higher AOV', '30% increased CLV', '60% better CTR'],
    featured: true,
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop'
  },
  {
    id: '3',
    title: 'Predictive Churn Prevention',
    slug: 'churn-prevention',
    category: 'Retention',
    industry: ['SaaS', 'Telecom', 'Subscription', 'Banking'],
    problemStatement: 'Customer churn is expensive and often detected too late, when retention efforts are no longer effective.',
    approach: 'Predictive models identify at-risk customers weeks before they churn, enabling proactive retention campaigns with personalized interventions.',
    benefits: [
      'Reduce churn rates by up to 45%',
      'Increase customer retention by 35%',
      'Improve campaign effectiveness by 50%',
      'Lower customer acquisition costs'
    ],
    kpis: ['45% churn reduction', '35% better retention', '3-month early warning'],
    featured: true,
    image: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&h=400&fit=crop'
  },
  {
    id: '4',
    title: 'Advanced Fraud Detection',
    slug: 'fraud-detection',
    category: 'Security',
    industry: ['Banking', 'E-commerce', 'Insurance', 'Payments'],
    problemStatement: 'Traditional rule-based fraud detection systems generate too many false positives while missing sophisticated fraud patterns.',
    approach: 'Real-time machine learning models analyze transaction patterns, device fingerprints, and behavioral anomalies to detect fraud with high precision.',
    benefits: [
      'Reduce false positives by 70%',
      'Detect fraud 5x faster than traditional methods',
      'Prevent losses worth millions annually',
      'Improve customer experience with fewer blocks'
    ],
    kpis: ['70% fewer false positives', '5x faster detection', '99.8% accuracy'],
    featured: true,
    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=400&fit=crop'
  },
  {
    id: '5',
    title: 'Dynamic Pricing Optimization',
    slug: 'dynamic-pricing',
    category: 'Pricing',
    industry: ['E-commerce', 'Travel', 'Hospitality', 'Retail'],
    problemStatement: 'Static pricing strategies miss revenue opportunities and fail to respond to market dynamics and competitor actions.',
    approach: 'AI-driven pricing algorithms analyze market conditions, competitor prices, demand patterns, and customer segments to optimize prices in real-time.',
    benefits: [
      'Increase revenue by 15-25%',
      'Improve profit margins by 20%',
      'Respond to market changes instantly',
      'Optimize inventory turnover'
    ],
    kpis: ['25% revenue increase', '20% margin improvement', 'Real-time optimization'],
    featured: false,
    image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=600&h=400&fit=crop'
  },
  {
    id: '6',
    title: 'Customer Lifetime Value Prediction',
    slug: 'clv-prediction',
    category: 'Analytics',
    industry: ['E-commerce', 'SaaS', 'Retail', 'Subscription'],
    problemStatement: 'Without accurate CLV predictions, marketing spend is inefficient and customer acquisition strategies are suboptimal.',
    approach: 'Machine learning models predict customer lifetime value using behavioral data, transaction history, and engagement patterns to guide marketing investments.',
    benefits: [
      'Optimize marketing spend allocation',
      'Increase ROI on customer acquisition by 40%',
      'Identify high-value customer segments',
      'Improve retention strategy targeting'
    ],
    kpis: ['40% better acquisition ROI', '90% prediction accuracy', '6-month forecasting'],
    featured: false,
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop'
  }
];

export const getFeaturedSolutions = () => solutions.filter(solution => solution.featured);
export const getSolutionBySlug = (slug: string) => solutions.find(solution => solution.slug === slug);
export const getSolutionsByCategory = (category: string) => solutions.filter(solution => solution.category === category);
export const getSolutionsByIndustry = (industry: string) => solutions.filter(solution => solution.industry.includes(industry));