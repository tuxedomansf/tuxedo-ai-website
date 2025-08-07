import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the main heading', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /transform your business with ai solutions/i })).toBeVisible();
  });

  test('should have working navigation links', async ({ page }) => {
    // Test Solutions link
    await page.getByRole('link', { name: 'Solutions' }).click();
    await expect(page).toHaveURL('/solutions');
    
    // Go back to home
    await page.goto('/');
    
    // Test Contact link
    await page.getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL('/contact');
  });

  test('should display service cards', async ({ page }) => {
    const serviceCards = page.locator('[data-testid="service-card"]');
    await expect(serviceCards).toHaveCount(6);
    
    // Check for specific services
    await expect(page.getByText('Finance Scoring')).toBeVisible();
    await expect(page.getByText('Upselling & Cross-selling')).toBeVisible();
    await expect(page.getByText('Churn Prediction')).toBeVisible();
    await expect(page.getByText('Fraud Detection')).toBeVisible();
  });

  test('should have working CTA buttons', async ({ page }) => {
    // Test Get Started button
    const getStartedButton = page.getByRole('link', { name: /get started/i }).first();
    await expect(getStartedButton).toBeVisible();
    await getStartedButton.click();
    await expect(page).toHaveURL('/contact');
    
    // Go back to home
    await page.goto('/');
    
    // Test Explore Solutions button
    const exploreSolutionsButton = page.getByRole('link', { name: /explore solutions/i });
    await expect(exploreSolutionsButton).toBeVisible();
    await exploreSolutionsButton.click();
    await expect(page).toHaveURL('/solutions');
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check that mobile menu button is visible
    const menuButton = page.getByRole('button', { name: /toggle menu/i });
    await expect(menuButton).toBeVisible();
    
    // Click menu button to open mobile menu
    await menuButton.click();
    
    // Check that mobile navigation is visible
    await expect(page.getByRole('navigation', { name: /mobile navigation/i })).toBeVisible();
    
    // Check that navigation links are present in mobile menu
    await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Solutions' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'About' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Contact' })).toBeVisible();
  });

  test('should pass accessibility tests', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper meta tags', async ({ page }) => {
    // Check for title
    await expect(page).toHaveTitle(/tuxedo ai/i);
    
    // Check for meta description
    const metaDescription = page.locator('meta[name="description"]');
    await expect(metaDescription).toHaveAttribute('content', /.+/);
    
    // Check for viewport meta tag
    const viewportMeta = page.locator('meta[name="viewport"]');
    await expect(viewportMeta).toHaveAttribute('content', /width=device-width/);
  });
});