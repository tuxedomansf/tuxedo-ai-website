export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
  linkedinUrl: string;
  order: number;
}

export const teamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'Dr. Sarah Chen',
    role: 'CEO & Co-Founder',
    bio: 'Former Google AI researcher with 15+ years in machine learning and business strategy. PhD in Computer Science from Stanford.',
    photo: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face',
    linkedinUrl: 'https://linkedin.com/in/sarahchen',
    order: 1,
  },
  {
    id: '2',
    name: 'Michael Rodriguez',
    role: 'CTO & Co-Founder',
    bio: 'Ex-Microsoft Principal Engineer specializing in scalable AI systems. Led AI infrastructure teams at Fortune 500 companies.',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
    linkedinUrl: 'https://linkedin.com/in/michaelrodriguez',
    order: 2,
  },
  {
    id: '3',
    name: 'Dr. Emily Watson',
    role: 'Head of Data Science',
    bio: 'Former McKinsey consultant turned AI expert. Specializes in predictive analytics and business intelligence solutions.',
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
    linkedinUrl: 'https://linkedin.com/in/emilywatson',
    order: 3,
  },
  {
    id: '4',
    name: 'James Park',
    role: 'VP of Engineering',
    bio: 'Full-stack engineer with expertise in cloud architecture and AI model deployment. Previously at Amazon Web Services.',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    linkedinUrl: 'https://linkedin.com/in/jamespark',
    order: 4,
  },
  {
    id: '5',
    name: 'Lisa Thompson',
    role: 'Head of Customer Success',
    bio: 'Business transformation expert with 12+ years helping enterprises adopt AI solutions. Former Deloitte consultant.',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face',
    linkedinUrl: 'https://linkedin.com/in/lisathompson',
    order: 5,
  },
  {
    id: '6',
    name: 'David Kim',
    role: 'Senior AI Engineer',
    bio: 'Specialized in computer vision and NLP. Published researcher with 20+ papers in top-tier AI conferences.',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face',
    linkedinUrl: 'https://linkedin.com/in/davidkim',
    order: 6,
  },
];