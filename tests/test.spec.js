import { test, expect } from '@playwright/test';

test.describe('ActivityChart Component', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/activity');
    // Wait for chart to load
    await page.waitForSelector('.recharts-wrapper');
  });

  test('handles calendar date changes and updates chart', async ({ page }) => {
    // Verify initial state
    await expect(page.getByRole('heading', { name: 'Hourly Message Count' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Single Date/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Date Range/i })).toBeVisible();
    await expect(page.locator('.recharts-wrapper')).toBeVisible();

    // Store initial chart data
    const initialPeakValue = await page.locator('circle:nth-child(19)').getAttribute('cy')
    
    await page.getByRole('button').filter({ hasText: 'Nov 16, 2024' }).click();



    // Click calendar button and change date
    await page.getByRole('button').filter({ has: page.locator('.h-4.w-4') }).first().click();
    await page.getByText('14').click(); // Click on the 14th

      
    const newPeakValue = await page.locator('circle:nth-child(19)').getAttribute('cy');
   
    // Verify date display has changed

    
    // Compare chart values
    expect(initialPeakValue).not.toBe(newPeakValue);

    // Additional verification that the chart is responsive
    await expect(page.locator('.recharts-line')).toBeVisible();
    await expect(page.locator('.recharts-xAxis')).toBeVisible();
    await expect(page.locator('.recharts-yAxis')).toBeVisible();
  });

  test('switches between date modes', async ({ page }) => {
    // Date Range mode
    await page.getByRole('button', { name: /Date Range/i }).click();
    await expect(page.locator('h2:has-text("Daily Message Count")')).toBeVisible();
    
    // Single Date mode
    await page.getByRole('button', { name: /Single Date/i }).click();
    await expect(page.locator('h2:has-text("Hourly Message Count")')).toBeVisible();
  });

  test('opens date picker', async ({ page }) => {
    // Click calendar button and verify picker opens
    await page.getByRole('button').filter({ has: page.locator('.h-4.w-4') }).first().click();
    await expect(page.locator('div[role="dialog"]')).toBeVisible();
  });

  test('handles API errors', async ({ page }) => {
    // Mock API error
    await page.route('**/api/s/s*', route => 
      route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal server error' })
      })
    );
    
    await page.getByRole('button').filter({ has: page.locator('.h-4.w-4') }).first().click();
    await expect(page.getByText(/Failed to fetch activity data/i)).toBeVisible();
  });
});