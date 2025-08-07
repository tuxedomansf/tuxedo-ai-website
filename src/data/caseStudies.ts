import { CaseStudy } from '@/types';

export const caseStudies: CaseStudy[] = [
  {
    id: '1',
    title: 'Reducing Loan Defaults by 35% for Regional Bank',
    slug: 'reducing-loan-defaults',
    client: 'MidWest Financial',
    industry: 'Banking',
    challenge: 'MidWest Financial was experiencing higher-than-industry-average default rates on personal loans, leading to significant revenue loss and increased risk exposure.',
    solution: 'We implemented our AI-powered credit scoring system that analyzed over 200 data points per applicant, including traditional credit metrics and alternative data sources like transaction patterns and behavioral indicators.',
    results: [
      '35% reduction in loan defaults within 6 months',
      '25% increase in loan approvals for qualified borrowers',
      '10x faster application processing time',
      '$4.2M annual savings from reduced defaults'
    ],
    image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=500&fit=crop',
    featured: true
  },
  {
    id: '2',
    title: 'Boosting E-commerce Revenue by 40% with Intelligent Recommendations',
    slug: 'ecommerce-revenue-boost',
    client: 'StyleHaven',
    industry: 'E-commerce',
    challenge: 'StyleHaven, an online fashion retailer, was struggling with low average order values and poor conversion rates on product recommendations.',
    solution: 'We deployed our intelligent upselling and cross-selling engine that analyzed customer browsing behavior, purchase history, and preferences to deliver highly personalized product suggestions.',
    results: [
      '40% increase in average order value',
      '60% improvement in recommendation click-through rates',
      '28% boost in customer lifetime value',
      'ROI of 380% within the first year'
    ],
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=500&fit=crop',
    featured: true
  },
  {
    id: '3',
    title: 'Reducing Customer Churn by 45% for SaaS Company',
    slug: 'reducing-saas-churn',
    client: 'CloudWorks',
    industry: 'SaaS',
    challenge: 'CloudWorks was experiencing high customer churn rates, with many customers canceling subscriptions without warning signs, making retention efforts ineffective.',
    solution: 'We implemented our predictive churn prevention system that identified at-risk customers weeks before they showed explicit signs of leaving, enabling proactive retention campaigns.',
    results: [
      '45% reduction in customer churn within 3 months',
      'Early warning of potential churn 3-4 weeks in advance',
      '35% improvement in customer retention rates',
      '22% increase in annual recurring revenue'
    ],
    image: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=500&fit=crop',
    featured: true
  },
  {
    id: '4',
    title: 'Detecting Sophisticated Fraud Patterns for Payment Processor',
    slug: 'detecting-fraud-patterns',
    client: 'SecurePay',
    industry: 'Payments',
    challenge: 'SecurePay was struggling with high rates of false positives in their fraud detection system, leading to legitimate transactions being declined and customer frustration.',
    solution: 'We deployed our advanced fraud detection system that used machine learning to analyze transaction patterns, device fingerprints, and behavioral anomalies in real-time.',
    results: [
      '70% reduction in false positives',
      '5x faster fraud detection',
      '99.8% accuracy in fraud identification',
      'Prevented $12M in potential fraud losses'
    ],
    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=500&fit=crop',
    featured: false
  }
];

export const getFeaturedCaseStudies = () => caseStudies.filter(study => study.featured);
export const getCaseStudyBySlug = (slug: string) => caseStudies.find(study => study.slug === slug);