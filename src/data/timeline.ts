export interface TimelineMilestone {
  id: string;
  year: string;
  title: string;
  description: string;
  type: 'founding' | 'milestone' | 'award' | 'expansion';
  icon: string;
}

export const timelineMilestones: TimelineMilestone[] = [
  {
    id: '1',
    year: '2019',
    title: 'Company Founded',
    description: 'Tuxedo AI was founded by Dr. Sarah Chen and Michael Rodriguez with a vision to democratize AI for businesses.',
    type: 'founding',
    icon: 'rocket',
  },
  {
    id: '2',
    year: '2020',
    title: 'First Major Client',
    description: 'Successfully deployed our first AI-powered credit scoring solution for a Fortune 500 financial institution.',
    type: 'milestone',
    icon: 'target',
  },
  {
    id: '3',
    year: '2021',
    title: 'Series A Funding',
    description: 'Raised $5M in Series A funding to expand our AI solutions portfolio and engineering team.',
    type: 'milestone',
    icon: 'trending-up',
  },
  {
    id: '4',
    year: '2022',
    title: 'AI Innovation Award',
    description: 'Received the "Best AI Innovation" award from TechCrunch for our predictive churn prevention platform.',
    type: 'award',
    icon: 'award',
  },
  {
    id: '5',
    year: '2023',
    title: 'International Expansion',
    description: 'Expanded operations to Europe and Asia, serving clients across 15 countries with localized AI solutions.',
    type: 'expansion',
    icon: 'globe',
  },
  {
    id: '6',
    year: '2024',
    title: 'AI Ethics Certification',
    description: 'Achieved ISO/IEC 23053 certification for AI risk management and ethical AI development practices.',
    type: 'award',
    icon: 'shield-check',
  },
];