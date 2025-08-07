'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ContactFormData } from '@/types';
import { Send, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { analytics } from '@/lib/analytics';

// Enhanced validation schema using Zod
const contactFormSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes'),
  
  email: z.string()
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters'),
  
  company: z.string()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name must be less than 100 characters'),
  
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be less than 2000 characters'),
  
  consent: z.boolean().refine(val => val === true, {
    message: 'You must agree to the privacy policy'
  })
});

type ContactFormInputs = z.infer<typeof contactFormSchema>;

interface ContactFormProps {
  onSubmit?: (data: ContactFormData) => Promise<void>;
  className?: string;
}

export default function ContactForm({ onSubmit, className = '' }: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    watch
  } = useForm<ContactFormInputs>({
    resolver: zodResolver(contactFormSchema),
    mode: 'onBlur' // Validate on blur for better user experience
  });

  // Watch form values for accessibility announcements
  const watchedFields = watch();

  // Enhanced CAPTCHA implementation with refresh capability
  const generateCaptcha = () => {
    const operations = ['+', '-', '×'];
    const operation = operations[Math.floor(Math.random() * 2)]; // Only use + and - for simplicity
    
    let num1, num2, answer;
    
    if (operation === '+') {
      num1 = Math.floor(Math.random() * 10) + 1;
      num2 = Math.floor(Math.random() * 10) + 1;
      answer = num1 + num2;
    } else if (operation === '-') {
      num1 = Math.floor(Math.random() * 10) + 5; // Ensure num1 > num2
      num2 = Math.floor(Math.random() * (num1 - 1)) + 1;
      answer = num1 - num2;
    } else {
      num1 = Math.floor(Math.random() * 5) + 1; // Keep multiplication simple
      num2 = Math.floor(Math.random() * 5) + 1;
      answer = num1 * num2;
    }
    
    return { 
      question: `${num1} ${operation} ${num2}`, 
      answer: answer 
    };
  };

  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  // Refresh CAPTCHA function
  const refreshCaptcha = () => {
    setCaptcha(generateCaptcha());
    setCaptchaInput('');
    setCaptchaError('');
  };

  // Reset form status when user starts typing again after an error
  useEffect(() => {
    if (submitStatus === 'error' && isDirty) {
      setSubmitStatus('idle');
    }
  }, [watchedFields, isDirty, submitStatus]);

  // Track form start when user begins typing
  useEffect(() => {
    if (isDirty) {
      analytics.trackContactFormStart();
    }
  }, [isDirty]);

  const onFormSubmit = async (data: ContactFormInputs) => {
    // Validate CAPTCHA
    if (captchaInput === '') {
      setCaptchaError('Please complete the security check');
      return;
    }
    
    if (parseInt(captchaInput) !== captcha.answer) {
      setCaptchaError('Incorrect answer, please try again');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setCaptchaError('');

    try {
      const formData: ContactFormData = {
        ...data,
        source: 'contact-form'
      };

      if (onSubmit) {
        await onSubmit(formData);
      } else {
        // Default submission logic
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to submit form');
        }
      }

      setSubmitStatus('success');
      analytics.trackContactFormSubmit(true);
      reset();
      setCaptchaInput('');
      refreshCaptcha();
      setErrorMessage('');
    } catch (error) {
      console.error('Form submission error:', error);
      setSubmitStatus('error');
      analytics.trackContactFormSubmit(false);
      setErrorMessage(error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`max-w-2xl mx-auto ${className}`}>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
        {/* Name Field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            Full Name *
          </label>
          <input
            {...register('name')}
            type="text"
            id="name"
            className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base touch-manipulation"
            placeholder="Enter your full name"
            aria-describedby={errors.name ? 'name-error' : undefined}
          />
          {errors.name && (
            <p id="name-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address *
          </label>
          <input
            {...register('email')}
            type="email"
            id="email"
            className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base touch-manipulation"
            placeholder="Enter your email address"
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <p id="email-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Company Field */}
        <div>
          <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-2">
            Company Name *
          </label>
          <input
            {...register('company')}
            type="text"
            id="company"
            className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base touch-manipulation"
            placeholder="Enter your company name"
            aria-describedby={errors.company ? 'company-error' : undefined}
          />
          {errors.company && (
            <p id="company-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.company.message}
            </p>
          )}
        </div>

        {/* Message Field */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
            Message *
          </label>
          <textarea
            {...register('message')}
            id="message"
            rows={5}
            className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-vertical text-base touch-manipulation"
            placeholder="Tell us about your AI needs and how we can help..."
            aria-describedby={errors.message ? 'message-error' : undefined}
          />
          {errors.message && (
            <p id="message-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.message.message}
            </p>
          )}
        </div>

        {/* CAPTCHA */}
        <div>
          <label htmlFor="captcha" className="block text-sm font-medium text-gray-700 mb-2">
            Security Check: What is {captcha.question}? *
          </label>
          <div className="flex">
            <input
              type="number"
              id="captcha"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-l-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base touch-manipulation"
              placeholder="Enter the answer"
              aria-describedby={captchaError ? 'captcha-error' : undefined}
              required
            />
            <button
              type="button"
              onClick={refreshCaptcha}
              className="bg-gray-100 px-4 py-3 rounded-r-2xl border border-l-0 border-gray-300 hover:bg-gray-200 transition-colors touch-manipulation"
              aria-label="Refresh security check"
            >
              <RefreshCw className="h-5 w-5 text-gray-600" />
            </button>
          </div>
          {captchaError && (
            <p id="captcha-error" className="mt-1 text-sm text-red-600" role="alert">
              {captchaError}
            </p>
          )}
        </div>

        {/* Consent Checkbox */}
        <div className="flex items-start space-x-3">
          <input
            {...register('consent')}
            type="checkbox"
            id="consent"
            className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            aria-describedby={errors.consent ? 'consent-error' : undefined}
          />
          <label htmlFor="consent" className="text-sm text-gray-700">
            I agree to the{' '}
            <a href="/privacy" className="text-blue-600 hover:text-blue-800 underline">
              Privacy Policy
            </a>{' '}
            and consent to being contacted about Tuxedo AI services. *
          </label>
        </div>
        {errors.consent && (
          <p id="consent-error" className="text-sm text-red-600" role="alert">
            {errors.consent.message}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-2xl font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 touch-manipulation text-base"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>Send Message</span>
            </>
          )}
        </button>

        {/* Status Messages */}
        {submitStatus === 'success' && (
          <div 
            className="flex items-center space-x-2 text-green-600 bg-green-50 p-4 rounded-2xl" 
            role="status"
            aria-live="polite"
          >
            <CheckCircle className="h-5 w-5" aria-hidden="true" />
            <span>Thank you! Your message has been sent successfully. We&apos;ll get back to you soon.</span>
          </div>
        )}

        {submitStatus === 'error' && (
          <div 
            className="flex items-center space-x-2 text-red-600 bg-red-50 p-4 rounded-2xl"
            role="alert"
            aria-live="assertive"
          >
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
            <span>
              {errorMessage || 'Sorry, there was an error sending your message. Please check the form and try again.'}
            </span>
          </div>
        )}
      </form>
    </div>
  );
}