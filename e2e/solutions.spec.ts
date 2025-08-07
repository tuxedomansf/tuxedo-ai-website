import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Solutions Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/solutions');
  });

  test('should display solutions page with filters and grid', async ({ page }) => {
    // Check for page heading
    await expect(page.getByRole('heading', { name: /ai solutions/i })).toBeVisible();
    
    // Check for filter section
    await expect(page.getByText(/filter by/i)).toBeVisible();
    
    // Check for solution cards
    const solutionCards = page.locator('[data-testid="solution-card"]');
    await expect(solutionCards.first()).toBeVisible();
  });

  test('should filter solutions by category', async ({ page }) => {
    // Get initial count of solutions
    const allSolutions = page.locator('[data-testid="solution-card"]');
    const initialCount = await allSolutions.count();
    
    // Click on a filter (e.g., Finance)
    await page.getByRole('button', { name: /finance/i }).click();
    
    // Wait for filtering to complete
    await page.waitForTimeout(500);
    
    // Check that solutions are filtered
    const filteredSolutions = page.locator('[data-testid="solution-card"]');
    const filteredCount = await filteredSolutions.count();
    
    // Should have fewer or equal solutions after filtering
    expect(filteredCount).toBeLessThanOrEqual(initialCount);
  });

  test('should navigate to solution detail page', async ({ page }) => {
    // Click on the first solution card
    const firstSolution = page.locator('[data-testid="solution-card"]').first();
    const solutionTitle = await firstSolution.getByRole('heading').textContent();
    
    await firstSolution.click();
    
    // Should navigate to solution detail page
    await expect(page).toHaveURL(/\/solutions\/.+/);
    
    // Should display solution details
    await expect(page.getByRole('heading', { name: new RegExp(solutionTitle || '', 'i') })).toBeVisible();
  });

  test('should display solution details correctly', async ({ page }) => {
    // Navigate to a specific solution
    await page.goto('/solutions/ai-credit-scoring');
    
    // Check for solution details
    await expect(page.getByRole('heading')).toBeVisible();
    await expect(page.getByText(/problem statement/i)).toBeVisible();
    await expect(page.getByText(/our approach/i)).toBeVisible();
    await expect(page.getByText(/key benefits/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /contact sales/i })).toBeVisible();
  });

  test('should have working contact sales button', async ({ page }) => {
    // Navigate to a specific solution
    await page.goto('/solutions/ai-credit-scoring');
    
    // Click contact sales button
    await page.getByRole('button', { name: /contact sales/i }).click();
    
    // Should navigate to contact page
    await expect(page).toHaveURL('/contact');
  });

  test('should be accessible', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check that page is still usable on mobile
    await expect(page.getByRole('heading', { name: /ai solutions/i })).toBeVisible();
    
    // Check that filters are accessible on mobile
    await expect(page.getByText(/filter by/i)).toBeVisible();
    
    // Check that solution cards are displayed properly
    const solutionCards = page.locator('[data-testid="solution-card"]');
    await expect(solutionCards.first()).toBeVisible();
  });

  test('should handle empty filter results gracefully', async ({ page }) => {
    // Apply multiple filters that might result in no matches
    await page.getByRole('button', { name: /finance/i }).click();
    await page.getByRole('button', { name: /retail/i }).click();
    
    // Wait for filtering
    await page.waitForTimeout(500);
    
    // Should show appropriate message or maintain good UX
    const solutionCards = page.locator('[data-testid="solution-card"]');
    const cardCount = await solutionCards.count();
    
    if (cardCount === 0) {
      // Should show a "no results" message or similar
      await expect(page.getByText(/no solutions found/i).or(page.getByText(/no results/i))).toBeVisible();
    }
  });
});