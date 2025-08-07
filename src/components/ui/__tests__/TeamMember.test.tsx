import { render, screen, fireEvent } from '@testing-library/react';
import TeamMember from '../TeamMember';

// Mock Next.js components
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, onError, ...props }: any) => (
    <img 
      src={src} 
      alt={alt} 
      onError={onError}
      {...props} 
    />
  ),
}));

jest.mock('next/link', () => {
  return function MockLink({ children, href, ...props }: any) {
    return <a href={href} {...props}>{children}</a>;
  };
});

describe('TeamMember', () => {
  const mockMember = {
    id: '1',
    name: 'John Doe',
    role: 'Senior AI Engineer',
    bio: 'John is a passionate AI engineer with 10+ years of experience in machine learning and data science.',
    photo: '/team/john-doe.jpg',
    linkedinUrl: 'https://linkedin.com/in/johndoe',
    order: 1,
  };

  it('renders team member information correctly', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Senior AI Engineer')).toBeInTheDocument();
    expect(screen.getByText(/John is a passionate AI engineer/)).toBeInTheDocument();
  });

  it('renders team member photo with correct alt text', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    const photo = screen.getByAltText('John Doe - Senior AI Engineer');
    expect(photo).toBeInTheDocument();
    expect(photo).toHaveAttribute('src', '/team/john-doe.jpg');
  });

  it('renders LinkedIn link with correct attributes', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    const linkedinLink = screen.getByLabelText(/view john doe's linkedin profile/i);
    expect(linkedinLink).toBeInTheDocument();
    expect(linkedinLink).toHaveAttribute('href', 'https://linkedin.com/in/johndoe');
    expect(linkedinLink).toHaveAttribute('target', '_blank');
    expect(linkedinLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('displays fallback avatar when image fails to load', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    const image = screen.getByAltText('John Doe - Senior AI Engineer');
    
    // Simulate image load error
    fireEvent.error(image);
    
    // Should show fallback with initials
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('generates correct initials for fallback avatar', () => {
    const memberWithLongName = {
      ...mockMember,
      name: 'Mary Jane Watson Smith',
    };
    
    render(<TeamMember member={memberWithLongName} index={0} />);
    
    const image = screen.getByAltText('Mary Jane Watson Smith - Senior AI Engineer');
    fireEvent.error(image);
    
    // Should show initials for first and last name parts
    expect(screen.getByText('MJWS')).toBeInTheDocument();
  });

  it('has proper semantic structure', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent('John Doe');
    
    const link = screen.getByRole('link');
    expect(link).toBeInTheDocument();
  });

  it('applies hover effects', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    const container = screen.getByText('John Doe').closest('.bg-white');
    expect(container).toHaveClass('hover:shadow-xl', 'transition-shadow');
  });

  it('renders with responsive image sizing', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    const image = screen.getByAltText('John Doe - Senior AI Engineer');
    expect(image).toHaveAttribute('sizes', '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw');
  });

  it('has proper accessibility for LinkedIn link', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    const linkedinLink = screen.getByLabelText(/view john doe's linkedin profile/i);
    expect(linkedinLink).toHaveClass('hover:bg-white', 'transition-colors');
  });

  it('renders bio text with proper styling', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    const bio = screen.getByText(/John is a passionate AI engineer/);
    expect(bio).toHaveClass('text-gray-600', 'text-sm', 'leading-relaxed');
  });

  it('renders role with proper styling', () => {
    render(<TeamMember member={mockMember} index={0} />);
    
    const role = screen.getByText('Senior AI Engineer');
    expect(role).toHaveClass('text-blue-600', 'font-medium');
  });
});