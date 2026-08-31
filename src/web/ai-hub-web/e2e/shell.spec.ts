import { test, expect } from '@playwright/test';

/**
 * Smoke e2e — verifies the SSR shell renders real content (not a blank app-root),
 * the §5 nav links work, and theme toggle functions. The full §85 workflow is
 * added in Phase 1+ once data is wired.
 */
test.describe('AI Hub shell', () => {
  test('homepage prerenders hero content', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Find the best AI');
    await expect(page.getByRole('button', { name: 'Explore Free AI' })).toBeVisible();
  });

  test('nav navigates to each top-level section', async ({ page }) => {
    await page.goto('/');
    for (const label of ['Discover', 'Compare', 'Local AI', 'Learn', 'News', 'Community', 'Alerts']) {
      await page.getByRole('link', { name: label, exact: true }).first().click();
      await expect(page).toHaveURL(new RegExp(`/${label.toLowerCase().replace(' ', '-') === 'local ai' ? 'local-ai' : label.toLowerCase()}`));
      await page.goto('/');
    }
  });

  test('theme toggle switches dark/light', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await expect(html).toHaveAttribute('data-theme', 'light');
  });
});
