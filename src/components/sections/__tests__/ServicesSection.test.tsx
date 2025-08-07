import { render, screen } from '@testing-library/react';
import ServicesSection from '../ServicesSection';

// Mock ServiceCard component
jest.mock('@/components/ui/ServiceCard', () => {
  return function MockServiceCard({ title, description, href }: any) {
    return (
      <div data-testid="service-card">
        <h3>{title}</h3>
        <p>{description}</p>
        <a href={href}>Learn more</a>
      </div>
    );
  };
});

describe('ServicesSection', () => {
  it('renders the services section with correct heading', () => {
    render(<ServicesSection />);
    
    const heading = screen.getByRole('heading', { name: /our ai solutions/i });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveAttribute('id', 'services-heading');
  });

  it('renders the section description', () => {
    render(<ServicesSection />);
    
    const description = screen.getByText(/cutting-edge artificial intelligence solutions/i);
    expect(description).toBeInTheDocument();
  });

  it('renders all six service cards', () => {
    render(<ServicesSection />);
    
    const serviceCards = screen.getAllByTestId('service-card');
    expect(serviceCards).toHaveLength(6);
  });

  it('renders Finance Scoring service with correct details', () => {
    render(<ServicesSection />);
    
    expect(screen.getByText('Finance Scoring')).toBeInTheDocument();
    expect(screen.getByText(/AI-powered credit scoring that reduces defaults by 35%/i)).toBeInTheDocument();
  });

  it('renders Upselling & Cross-selling service with correct details', () => {
    render(<ServicesSection />);
    
    expect(screen.getByText('Upselling & Cross-selling')).toBeInTheDocument();
    expect(screen.getByText(/Intelligent recommendation engines that increase average order value by 40%/i)).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<ServicesSection />);
    
    const section = screen.getByLabelText('services-heading');
    expect(section).toBeInTheDocument();
  });
});