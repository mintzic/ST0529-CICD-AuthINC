import { test, expect } from '@playwright/test';

test.describe('ActivityChart Component', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/activity');
    // Wait for chart to load
    await page.waitForSelector('.recharts-wrapper');
  });
//correct
  test('handles calendar date changes and updates chart', async ({ page }) => {
    // Verify initial state
    await expect(page.getByRole('heading', { name: 'Hourly Message Count' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Single Date/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Date Range/i })).toBeVisible();
    await expect(page.locator('.recharts-wrapper')).toBeVisible();

    // Store initial chart data
    const initialPeakValue = await page.locator('circle:nth-child(19)').getAttribute('cy')

await page.getByRole('button').filter({ 
  hasText: new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}).click();



    // Click calendar button and change date
    await page.getByRole('button').filter({ has: page.locator('.h-4.w-4') }).first().click();

await page.locator('div[class*="text-center"][class*="rounded"]:text("14")').click({ timeout: 5000, force: true });

      
    const newPeakValue = await page.locator('circle:nth-child(19)').getAttribute('cy');
   
    // Verify date display has changed

    
    // Compare chart values
    console.log(initialPeakValue);
    console.log(newPeakValue);
    expect(initialPeakValue).not.toBe(newPeakValue);

    // Additional verification that the chart is responsive
    await expect(page.locator('.recharts-line')).toBeVisible();
    await expect(page.locator('.recharts-xAxis')).toBeVisible();
    await expect(page.locator('.recharts-yAxis')).toBeVisible();
  });

  test('switches between date modes', async ({ page }) => {
    // Date Range mode
    await page.getByRole('button', { name: /Date Range/i }).click();  
    await expect(page.getByRole('heading', { name: 'Daily Message Count' })).toBeVisible();
    
    const initialPeakValue = await page.locator('circle:nth-child(2)').getAttribute('cy');

    
    // Single Date mode
    await page.getByRole('button', { name: /Single Date/i }).click();
    await expect(page.locator('h2:has-text("Hourly Message Count")')).toBeVisible();
  });

});