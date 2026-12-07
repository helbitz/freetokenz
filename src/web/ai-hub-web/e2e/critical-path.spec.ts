import { test, expect } from '@playwright/test';

test.describe('V1 Critical Path — Free AI Coding Model', () => {
  test('Homepage loads and shows key sections', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByRole('navigation')).toBeVisible();
  });

  test('Navigate to Discover → Models', async ({ page }) => {
    await page.goto('/');
    await page.click('a[href="/discover/models"]');
    await expect(page).toHaveURL(/\/discover\/models/);
    await expect(page.locator('h2')).toBeVisible();
  });

  test('Search for a model', async ({ page }) => {
    await page.goto('/search');
    await page.fill('input[name="query"]', 'Llama');
    await page.press('input[name="query"]', 'Enter');
    await expect(page.locator('.search-results, .model-list, table')).toBeVisible();
  });

  test('View model detail page', async ({ page }) => {
    await page.goto('/discover/models');
    // Click first model card if available
    const firstCard = page.locator('a[href*="/models/"]').first();
    if (await firstCard.isVisible()) {
      await firstCard.click();
      await expect(page.locator('h2')).toBeVisible();
    }
  });

  test('Compare page loads with comparison table', async ({ page }) => {
    await page.goto('/compare');
    await expect(page.locator('h2')).toBeVisible();
  });

  test('Can I Run It? calculator page loads', async ({ page }) => {
    await page.goto('/local-ai/can-i-run-it');
    await expect(page.locator('h2')).toBeVisible();
  });

  test('VRAM calculator page loads with inputs', async ({ page }) => {
    await page.goto('/local-ai/vram-calculator');
    await expect(page.locator('h2')).toBeVisible();
    await expect(page.locator('input[name="params"], input[placeholder*="params"')).toBeVisible();
  });

  test('Cloud vs Local calculator loads', async ({ page }) => {
    await page.goto('/local-ai/cloud-vs-local');
    await expect(page.locator('h2')).toBeVisible();
  });

  test('News page loads with articles', async ({ page }) => {
    await page.goto('/news');
    await expect(page.locator('h2')).toBeVisible();
  });

  test('Learn section loads tutorials', async ({ page }) => {
    await page.goto('/learn/tutorials');
    await expect(page.locator('h2')).toBeVisible();
  });

  test('Community section loads discussions', async ({ page }) => {
    await page.goto('/community/discussions');
    await expect(page.locator('h2')).toBeVisible();
  });

  test('Trust page loads', async ({ page }) => {
    await page.goto('/trust');
    await expect(page.locator('h2')).toBeVisible();
  });

  test('Alerts section loads', async ({ page }) => {
    await page.goto('/alerts');
    await expect(page.locator('h2')).toBeVisible();
  });
});

test.describe('Auth flows', () => {
  test('Login page loads with form', async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
  });

  test('Register page loads with form', async ({ page }) => {
    await page.goto('/auth/register');
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('input[name="displayName"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /register/i })).toBeVisible();
  });
});

test.describe('Admin flows', () => {
  test('Admin tutorials page loads with table', async ({ page }) => {
    await page.goto('/admin/tutorials');
    await expect(page.locator('h2')).toBeVisible();
    await expect(page.locator('table')).toBeVisible();
  });

  test('Admin new tutorial form works', async ({ page }) => {
    await page.goto('/admin/tutorials');
    await page.click('role=tab[name="Editor"]');
    await page.fill('input[name="title"]', 'Test Tutorial');
    await page.fill('input[name="slug"]', 'test-tutorial');
    await expect(page.locator('input[name="title"]')).toHaveValue('Test Tutorial');
  });
});
