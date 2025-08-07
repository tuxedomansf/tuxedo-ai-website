import { render, screen } from '@testing-library/react';
import { LineChart } from 'lucide-react';
import ServiceCard from '../ServiceCard';

// Mock Next.js Link component
jest.mock('next/link', () => {
  return function MockLink({ children, href, ...props }: any) {
    return <a href={href} {...props}>{children}</a>;
  };
});

describe('ServiceCard', () => {
  const defaultProps = {
    title: 'Test Service',
    description: 'This is a test service description',
    icon: <LineChart className="h-6 w-6 text-blue-600" />,
    href: '/test-service',
  };

  it('renders service card with title and description', () => {
    render(<ServiceCard {...defaultProps} />);
    
    expect(screen.getByText('Test Service')).toBeInTheDocument();
    expect(screen.getByText('This is a test service description')).toBeInTheDocument();
  });

  it('renders the provided icon', () => {
    render(<ServiceCard {...defaultProps} />);
    
    const iconContainer = screen.getByTestId('icon-container');
    expect(iconContainer).toHaveClass('w-12', 'h-12', 'bg-blue-100', 'rounded-xl');
  });

  it('renders learn more link with correct href', () => {
    render(<ServiceCard {...defaultProps} />);
    
    const learnMoreLink = screen.getByRole('link', { name: /learn more about test service/i });
    expect(learnMoreLink).toBeInTheDocument();
    expect(learnMoreLink).toHaveAttribute('href', '/test-service');
  });

  it('has proper accessibility attributes', () => {
    render(<ServiceCard {...defaultProps} />);
    
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent('Test Service');
    
    const link = screen.getByRole('link', { name: /learn more about test service/i });
    expect(link).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-blue-500');
  });

  it('applies custom className when provided', () => {
    const { container } = render(
      <ServiceCard {...defaultProps} className="custom-class" />
    );
    
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('custom-class');
  });

  it('renders with proper semantic structure', () => {
    render(<ServiceCard {...defaultProps} />);
    
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toBeInTheDocument();
    
    const link = screen.getByRole('link');
    expect(link).toBeInTheDocument();
  });

  it('has hover and focus states', () => {
    render(<ServiceCard {...defaultProps} />);
    
    const link = screen.getByRole('link', { name: /learn more about test service/i });
    expect(link).toHaveClass('hover:text-blue-800', 'transition-colors');
  });

  it('renders with responsive text classes', () => {
    render(<ServiceCard {...defaultProps} />);
    
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveClass('text-lg', 'sm:text-xl');
    
    const description = screen.getByText('This is a test service description');
    expect(description).toHaveClass('text-sm', 'sm:text-base');
  });

  it('includes arrow icon in learn more link', () => {
    render(<ServiceCard {...defaultProps} />);
    
    const link = screen.getByRole('link', { name: /learn more about test service/i });
    const arrowIcon = link.querySelector('svg');
    expect(arrowIcon).toBeInTheDocument();
    expect(arrowIcon).toHaveAttribute('aria-hidden', 'true');
  });
});