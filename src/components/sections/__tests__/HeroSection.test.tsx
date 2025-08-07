import { render, screen } from '@testing-library/react';
import HeroSection from '../HeroSection';

// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, ...props }: any) => (
    <img src={src} alt={alt} {...props} />
  ),
}));

describe('HeroSection', () => {
  it('renders the hero section with correct heading', () => {
    render(<HeroSection />);
    
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent('Transform Your Business with AI Solutions');
  });

  it('renders the hero description text', () => {
    render(<HeroSection />);
    
    const description = screen.getByText(/Unlock the power of artificial intelligence/i);
    expect(description).toBeInTheDocument();
  });

  it('renders call-to-action buttons with correct links', () => {
    render(<HeroSection />);
    
    const getStartedButton = screen.getByRole('link', { name: /get started with tuxedo ai solutions/i });
    const exploreSolutionsButton = screen.getByRole('link', { name: /explore our ai solutions/i });
    
    expect(getStartedButton).toBeInTheDocument();
    expect(getStartedButton).toHaveAttribute('href', '/contact');
    
    expect(exploreSolutionsButton).toBeInTheDocument();
    expect(exploreSolutionsButton).toHaveAttribute('href', '/solutions');
  });

  it('renders hero image with proper alt text', () => {
    render(<HeroSection />);
    
    const heroImage = screen.getByAltText(/modern office environment showcasing ai technology/i);
    expect(heroImage).toBeInTheDocument();
  });

  it('renders success metrics floating elements', () => {
    render(<HeroSection />);
    
    const reductionMetric = screen.getByText('35% Reduction');
    const decreaseMetric = screen.getByText('45% Decrease');
    
    expect(reductionMetric).toBeInTheDocument();
    expect(decreaseMetric).toBeInTheDocument();
    
    expect(screen.getByText('in Default Rates')).toBeInTheDocument();
    expect(screen.getByText('in Customer Churn')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<HeroSection />);
    
    const section = screen.getByLabelText('Hero section');
    expect(section).toBeInTheDocument();
    
    const successMetrics = screen.getAllByLabelText('Success metric');
    expect(successMetrics).toHaveLength(2);
  });

  it('has proper focus management for buttons', () => {
    render(<HeroSection />);
    
    const getStartedButton = screen.getByRole('link', { name: /get started with tuxedo ai solutions/i });
    const exploreSolutionsButton = screen.getByRole('link', { name: /explore our ai solutions/i });
    
    expect(getStartedButton).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-blue-500');
    expect(exploreSolutionsButton).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-blue-500');
  });

  it('renders with responsive classes', () => {
    render(<HeroSection />);
    
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveClass('text-3xl', 'sm:text-4xl', 'md:text-5xl', 'lg:text-6xl');
  });
});