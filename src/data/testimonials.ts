import { Testimonial } from '@/types';

export const testimonials: Testimonial[] = [
  {
    id: '1',
    clientName: 'Sarah Johnson',
    company: 'TechCorp Financial',
    role: 'Chief Technology Officer',
    content: 'Tuxedo AI transformed our credit scoring process. We\'ve seen a 35% reduction in defaults while approving 25% more qualified borrowers. The ROI was evident within the first quarter.',
    rating: 5,
    logo: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&h=100&fit=crop',
    featured: true
  },
  {
    id: '2',
    clientName: 'Michael Chen',
    company: 'RetailMax',
    role: 'VP of E-commerce',
    content: 'The intelligent upselling system increased our average order value by 40%. Our customers love the personalized recommendations, and our revenue has grown significantly.',
    rating: 5,
    logo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=200&h=100&fit=crop',
    featured: true
  },
  {
    id: '3',
    clientName: 'Emily Rodriguez',
    company: 'CloudSoft Solutions',
    role: 'Head of Customer Success',
    content: 'Tuxedo AI\'s churn prediction helped us reduce customer churn by 45%. We can now identify at-risk customers weeks in advance and take proactive action.',
    rating: 5,
    logo: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=200&h=100&fit=crop',
    featured: true
  },
  {
    id: '4',
    clientName: 'David Park',
    company: 'SecureBank',
    role: 'Director of Risk Management',
    content: 'The fraud detection system has been a game-changer. We\'ve reduced false positives by 70% while catching sophisticated fraud patterns we never could before.',
    rating: 5,
    logo: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=200&h=100&fit=crop',
    featured: false
  },
  {
    id: '5',
    clientName: 'Lisa Thompson',
    company: 'TravelHub',
    role: 'Revenue Manager',
    content: 'Dynamic pricing optimization increased our revenue by 22% in the first six months. The system responds to market changes instantly and optimizes our pricing strategy.',
    rating: 5,
    logo: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=200&h=100&fit=crop',
    featured: false
  }
];

export const getFeaturedTestimonials = () => testimonials.filter(testimonial => testimonial.featured);