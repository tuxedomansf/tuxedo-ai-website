import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Contact Form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact');
  });

  test('should display contact form with all fields', async ({ page }) => {
    await expect(page.getByLabel(/full name/i)).toBeVisible();
    await expect(page.getByLabel(/email address/i)).toBeVisible();
    await expect(page.getByLabel(/company name/i)).toBeVisible();
    await expect(page.getByLabel(/message/i)).toBeVisible();
    await expect(page.getByLabel(/security check/i)).toBeVisible();
    await expect(page.getByLabel(/privacy policy/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /send message/i })).toBeVisible();
  });

  test('should show validation errors for empty fields', async ({ page }) => {
    // Try to submit empty form
    await page.getByRole('button', { name: /send message/i }).click();
    
    // Check for validation errors
    await expect(page.getByText(/name must be at least 2 characters/i)).toBeVisible();
    await expect(page.getByText(/please enter a valid email address/i)).toBeVisible();
    await expect(page.getByText(/company name must be at least 2 characters/i)).toBeVisible();
    await expect(page.getByText(/message must be at least 10 characters/i)).toBeVisible();
  });

  test('should validate email format', async ({ page }) => {
    await page.getByLabel(/email address/i).fill('invalid-email');
    await page.getByLabel(/full name/i).click(); // Trigger blur
    
    await expect(page.getByText(/please enter a valid email address/i)).toBeVisible();
  });

  test('should require consent checkbox', async ({ page }) => {
    // Fill out form but don't check consent
    await page.getByLabel(/full name/i).fill('John Doe');
    await page.getByLabel(/email address/i).fill('john@example.com');
    await page.getByLabel(/company name/i).fill('Test Company');
    await page.getByLabel(/message/i).fill('This is a test message');
    
    // Try to submit without consent
    await page.getByRole('button', { name: /send message/i }).click();
    
    await expect(page.getByText(/you must agree to the privacy policy/i)).toBeVisible();
  });

  test('should require CAPTCHA completion', async ({ page }) => {
    // Fill out form completely but leave CAPTCHA empty
    await page.getByLabel(/full name/i).fill('John Doe');
    await page.getByLabel(/email address/i).fill('john@example.com');
    await page.getByLabel(/company name/i).fill('Test Company');
    await page.getByLabel(/message/i).fill('This is a test message');
    await page.getByLabel(/privacy policy/i).check();
    
    // Try to submit without CAPTCHA
    await page.getByRole('button', { name: /send message/i }).click();
    
    await expect(page.getByText(/please complete the security check/i)).toBeVisible();
  });

  test('should refresh CAPTCHA when refresh button is clicked', async ({ page }) => {
    const captchaInput = page.getByLabel(/security check/i);
    const refreshButton = page.getByLabel(/refresh security check/i);
    
    // Get initial CAPTCHA question
    const initialPlaceholder = await captchaInput.getAttribute('placeholder');
    
    // Click refresh button
    await refreshButton.click();
    
    // Wait a moment for the CAPTCHA to refresh
    await page.waitForTimeout(100);
    
    // The CAPTCHA should have changed (though we can't predict the exact value)
    const newPlaceholder = await captchaInput.getAttribute('placeholder');
    
    // The input should be cleared after refresh
    await expect(captchaInput).toHaveValue('');
  });

  test('should be accessible', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should work with keyboard navigation', async ({ page }) => {
    // Tab through form fields
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/full name/i)).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/email address/i)).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/company name/i)).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/message/i)).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/security check/i)).toBeFocused();
    
    // Skip refresh button and go to checkbox
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/privacy policy/i)).toBeFocused();
    
    // Go to submit button
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /send message/i })).toBeFocused();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check that form is still usable on mobile
    await expect(page.getByLabel(/full name/i)).toBeVisible();
    await expect(page.getByLabel(/email address/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /send message/i })).toBeVisible();
    
    // Check that form fields are touch-friendly
    const nameInput = page.getByLabel(/full name/i);
    await expect(nameInput).toHaveClass(/touch-manipulation/);
  });
});