import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactForm from '../ContactForm';

// Mock analytics
jest.mock('@/lib/analytics', () => ({
  analytics: {
    trackContactFormStart: jest.fn(),
    trackContactFormSubmit: jest.fn(),
  },
}));

// Mock fetch
global.fetch = jest.fn();

describe('ContactForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
  });

  it('renders all form fields', () => {
    render(<ContactForm />);
    
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/company name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/message/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/security check/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/privacy policy/i)).toBeInTheDocument();
  });

  it('renders submit button', () => {
    render(<ContactForm />);
    
    const submitButton = screen.getByRole('button', { name: /send message/i });
    expect(submitButton).toBeInTheDocument();
  });

  it('shows validation errors for empty required fields', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    
    const submitButton = screen.getByRole('button', { name: /send message/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/name must be at least 2 characters/i)).toBeInTheDocument();
    });
  });

  it('validates email format', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    
    const emailInput = screen.getByLabelText(/email address/i);
    await user.type(emailInput, 'invalid-email');
    await user.tab(); // Trigger blur validation
    
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    });
  });

  it('has proper accessibility attributes', () => {
    render(<ContactForm />);
    
    // Check for proper labels
    expect(screen.getByLabelText(/full name/i)).toHaveAttribute('id', 'name');
    expect(screen.getByLabelText(/email address/i)).toHaveAttribute('id', 'email');
    expect(screen.getByLabelText(/company name/i)).toHaveAttribute('id', 'company');
    expect(screen.getByLabelText(/message/i)).toHaveAttribute('id', 'message');
    
    // Check for required field indicators
    expect(screen.getByText(/full name \*/i)).toBeInTheDocument();
    expect(screen.getByText(/email address \*/i)).toBeInTheDocument();
    expect(screen.getByText(/company name \*/i)).toBeInTheDocument();
    expect(screen.getByText(/message \*/i)).toBeInTheDocument();
  });
});