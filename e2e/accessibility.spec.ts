import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Tests', () => {
  const pages = [
    { name: 'Homepage', url: '/' },
    { name: 'Solutions', url: '/solutions' },
    { name: 'Contact', url: '/contact' },
  ];

  pages.forEach(({ name, url }) => {
    test(`${name} should pass accessibility tests`, async ({ page }) => {
      await page.goto(url);
      
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      
      expect(accessibilityScanResults.violations).toEqual([]);
    });

    test(`${name} should have proper heading hierarchy`, async ({ page }) => {
      await page.goto(url);
      
      const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
      const headingLevels = await Promise.all(
        headings.map(async (heading) => {
          const tagName = await heading.evaluate(el => el.tagName.toLowerCase());
          return parseInt(tagName.charAt(1));
        })
      );
      
      // Should have at least one h1
      expect(headingLevels.filter(level => level === 1).length).toBeGreaterThanOrEqual(1);
      
      // Check heading hierarchy (no skipping levels)
      for (let i = 1; i < headingLevels.length; i++) {
        const currentLevel = headingLevels[i];
        const previousLevel = headingLevels[i - 1];
        
        // Current level should not be more than 1 level deeper than previous
        expect(currentLevel - previousLevel).toBeLessThanOrEqual(1);
      }
    });

    test(`${name} should have proper focus management`, async ({ page }) => {
      await page.goto(url);
      
      // Tab through interactive elements
      const interactiveElements = await page.locator('a, button, input, textarea, select').all();
      
      for (const element of interactiveElements.slice(0, 10)) { // Test first 10 elements
        await element.focus();
        
        // Check that focused element has visible focus indicator
        const focusedElement = page.locator(':focus');
        await expect(focusedElement).toBeVisible();
        
        // Check for focus ring or other focus indicators
        const hasOutline = await focusedElement.evaluate(el => {
          const styles = window.getComputedStyle(el);
          return styles.outline !== 'none' || 
                 styles.boxShadow.includes('rgb') || 
                 styles.border.includes('rgb');
        });
        
        expect(hasOutline).toBe(true);
      }
    });

    test(`${name} should have proper ARIA labels and roles`, async ({ page }) => {
      await page.goto(url);
      
      // Check that interactive elements have accessible names
      const buttons = await page.locator('button').all();
      for (const button of buttons) {
        const accessibleName = await button.getAttribute('aria-label') || 
                              await button.textContent() ||
                              await button.getAttribute('title');
        expect(accessibleName).toBeTruthy();
      }
      
      // Check that form inputs have labels
      const inputs = await page.locator('input[type="text"], input[type="email"], textarea').all();
      for (const input of inputs) {
        const id = await input.getAttribute('id');
        if (id) {
          const label = page.locator(`label[for="${id}"]`);
          await expect(label).toBeVisible();
        }
      }
      
      // Check that images have alt text
      const images = await page.locator('img').all();
      for (const image of images) {
        const alt = await image.getAttribute('alt');
        const ariaHidden = await image.getAttribute('aria-hidden');
        
        // Images should have alt text unless they're decorative (aria-hidden="true")
        if (ariaHidden !== 'true') {
          expect(alt).toBeTruthy();
        }
      }
    });
  });

  test('should support keyboard navigation across all pages', async ({ page }) => {
    for (const { url } of pages) {
      await page.goto(url);
      
      // Test Tab navigation
      await page.keyboard.press('Tab');
      let focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();
      
      // Test Shift+Tab navigation
      await page.keyboard.press('Shift+Tab');
      focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();
      
      // Test Enter key on focusable elements
      const firstLink = page.locator('a').first();
      if (await firstLink.isVisible()) {
        await firstLink.focus();
        // Note: We don't actually press Enter to avoid navigation in tests
        await expect(firstLink).toBeFocused();
      }
    }
  });

  test('should have proper color contrast', async ({ page }) => {
    for (const { url } of pages) {
      await page.goto(url);
      
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2aa'])
        .include('*')
        .analyze();
      
      // Filter for color contrast violations
      const colorContrastViolations = accessibilityScanResults.violations.filter(
        violation => violation.id === 'color-contrast'
      );
      
      expect(colorContrastViolations).toEqual([]);
    }
  });

  test('should work with screen reader simulation', async ({ page }) => {
    await page.goto('/');
    
    // Test that page has proper landmarks
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    
    // Test that navigation has proper role
    await expect(page.locator('nav')).toBeVisible();
    
    // Test that headings provide proper structure
    const h1 = page.locator('h1');
    await expect(h1).toBeVisible();
    
    // Test that lists are properly marked up
    const lists = await page.locator('ul, ol').all();
    for (const list of lists) {
      const listItems = await list.locator('li').all();
      expect(listItems.length).toBeGreaterThan(0);
    }
  });
});