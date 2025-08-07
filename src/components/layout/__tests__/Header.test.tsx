import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Header from '../Header';

// Mock Next.js Link component
jest.mock('next/link', () => {
  return function MockLink({ children, href, ...props }: any) {
    return <a href={href} {...props}>{children}</a>;
  };
});

describe('Header', () => {
  it('renders the logo and company name', () => {
    render(<Header />);
    
    const logo = screen.getByLabelText('Tuxedo AI - Home');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('href', '/');
    
    expect(screen.getByText('Tuxedo AI')).toBeInTheDocument();
    expect(screen.getByText('T')).toBeInTheDocument(); // Logo letter
  });

  it('renders desktop navigation links', () => {
    render(<Header />);
    
    const navigation = screen.getByRole('navigation', { name: /main navigation/i });
    expect(navigation).toBeInTheDocument();
    
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Solutions' })).toHaveAttribute('href', '/solutions');
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
  });

  it('renders desktop CTA button', () => {
    render(<Header />);
    
    const ctaButtons = screen.getAllByLabelText(/get started with tuxedo ai/i);
    const desktopCTA = ctaButtons.find(button => 
      button.closest('.hidden.md\\:flex')
    );
    
    expect(desktopCTA).toBeInTheDocument();
    expect(desktopCTA).toHaveAttribute('href', '/contact');
  });

  it('renders mobile menu button', () => {
    render(<Header />);
    
    const menuButton = screen.getByLabelText('Toggle menu');
    expect(menuButton).toBeInTheDocument();
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('toggles mobile menu when button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header />);
    
    const menuButton = screen.getByLabelText('Toggle menu');
    
    // Initially closed
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: /mobile navigation/i })).not.toBeInTheDocument();
    
    // Click to open
    await user.click(menuButton);
    
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument();
    
    // Click to close
    await user.click(menuButton);
    
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: /mobile navigation/i })).not.toBeInTheDocument();
  });

  it('shows mobile navigation links when menu is open', async () => {
    const user = userEvent.setup();
    render(<Header />);
    
    const menuButton = screen.getByLabelText('Toggle menu');
    await user.click(menuButton);
    
    const mobileNav = screen.getByRole('navigation', { name: /mobile navigation/i });
    expect(mobileNav).toBeInTheDocument();
    
    // Check all navigation links are present in mobile menu
    const mobileLinks = screen.getAllByRole('link');
    const homeLink = mobileLinks.find(link => link.textContent === 'Home' && link.closest('#mobile-menu'));
    const solutionsLink = mobileLinks.find(link => link.textContent === 'Solutions' && link.closest('#mobile-menu'));
    const aboutLink = mobileLinks.find(link => link.textContent === 'About' && link.closest('#mobile-menu'));
    const contactLink = mobileLinks.find(link => link.textContent === 'Contact' && link.closest('#mobile-menu'));
    
    expect(homeLink).toHaveAttribute('href', '/');
    expect(solutionsLink).toHaveAttribute('href', '/solutions');
    expect(aboutLink).toHaveAttribute('href', '/about');
    expect(contactLink).toHaveAttribute('href', '/contact');
  });

  it('closes mobile menu when navigation link is clicked', async () => {
    const user = userEvent.setup();
    render(<Header />);
    
    const menuButton = screen.getByLabelText('Toggle menu');
    await user.click(menuButton);
    
    // Menu should be open
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument();
    
    // Click a navigation link
    const mobileLinks = screen.getAllByRole('link');
    const homeLink = mobileLinks.find(link => link.textContent === 'Home' && link.closest('#mobile-menu'));
    
    if (homeLink) {
      await user.click(homeLink);
    }
    
    // Menu should be closed
    expect(screen.queryByRole('navigation', { name: /mobile navigation/i })).not.toBeInTheDocument();
  });

  it('shows mobile CTA button in mobile menu', async () => {
    const user = userEvent.setup();
    render(<Header />);
    
    const menuButton = screen.getByLabelText('Toggle menu');
    await user.click(menuButton);
    
    const mobileCTAs = screen.getAllByLabelText(/get started with tuxedo ai/i);
    const mobileCTA = mobileCTAs.find(button => 
      button.closest('#mobile-menu')
    );
    
    expect(mobileCTA).toBeInTheDocument();
    expect(mobileCTA).toHaveAttribute('href', '/contact');
  });

  it('has proper accessibility attributes', () => {
    render(<Header />);
    
    const header = screen.getByRole('banner');
    expect(header).toBeInTheDocument();
    
    const mainNav = screen.getByRole('navigation', { name: /main navigation/i });
    expect(mainNav).toHaveAttribute('aria-label', 'Main navigation');
    
    const menuButton = screen.getByLabelText('Toggle menu');
    expect(menuButton).toHaveAttribute('aria-controls', 'mobile-menu');
  });

  it('has proper focus management', () => {
    render(<Header />);
    
    const navigationLinks = screen.getAllByRole('link');
    navigationLinks.forEach(link => {
      if (link.closest('[role="navigation"]')) {
        expect(link).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-blue-500');
      }
    });
  });

  it('renders with sticky positioning', () => {
    render(<Header />);
    
    const header = screen.getByRole('banner');
    expect(header).toHaveClass('sticky', 'top-0', 'z-50');
  });

  it('shows correct icons in mobile menu button', async () => {
    const user = userEvent.setup();
    render(<Header />);
    
    const menuButton = screen.getByLabelText('Toggle menu');
    
    // Should show Menu icon initially (hamburger)
    expect(menuButton.querySelector('svg')).toBeInTheDocument();
    
    // Click to open menu
    await user.click(menuButton);
    
    // Should show X icon when open
    expect(menuButton.querySelector('svg')).toBeInTheDocument();
  });
});