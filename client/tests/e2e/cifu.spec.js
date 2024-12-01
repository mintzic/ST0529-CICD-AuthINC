import { test, expect } from '@playwright/test';

test.describe('Email Export', () => {
    test('should drag text element and export', async ({ page }) => {
      await page.goto('http://localhost:5173/template');
    
    // Click create new template
    await page.locator('text=Create New').click();

    // Fill in recipient email
    await page.getByPlaceholder('Enter recipient\'s email').fill('cifuasada79@gmail.com');

    // Fill in email subject
    await page.getByPlaceholder('Enter email subject').fill('Playwright Test');

    // Click continue to editor button
    await page.getByRole('button', { name: 'Continue to Editor' }).click();

    await expect(page).toHaveURL(/.*\/e/);

      // Find the text tool and canvas
      const textTool = page.locator('div').filter({ hasText: /^Text$/ }).first();
      const canvas = page.locator('.bg-white.rounded-lg.shadow.mx-auto');
  
      // Wait a bit before dragging
      await page.waitForTimeout(1000);
  
      // Perform drag and drop
      await textTool.hover();
      await textTool.dragTo(canvas);
  
      // Wait for element to be added
      await page.waitForTimeout(1000);
      
      // Enter template name
      const nameInput = page.getByPlaceholder('Enter template name *');
      await page.getByPlaceholder('Enter template name *').clear();
      await nameInput.fill('My Email Template');
  
      // Setup download listener
      const downloadPromise = page.waitForEvent('download');
      
      // Click export
      await page.getByText('Export').click();
  
      // Verify download
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('My Email Template.html');
    });
  });




  test.describe('Email Save on GitHub', () => {
    test('complete text editing flow', async ({ page }) => {
      await page.goto('http://localhost:5173/template');
      
      // Click create new template
      await page.locator('text=Create New').click();
  
      // Fill in recipient email
      await page.getByPlaceholder('Enter recipient\'s email').fill('cifuasada79@gmail.com');
  
      // Fill in email subject
      await page.getByPlaceholder('Enter email subject').fill('Playwright Test');
  
      // Click continue to editor button
      await page.getByRole('button', { name: 'Continue to Editor' }).click();
  
      await expect(page).toHaveURL(/.*\/e/);
  
      // Find the text tool and canvas
      const textTool = page.locator('div').filter({ hasText: /^Text$/ }).getByRole('img');
      const canvas = page.locator('.bg-white.rounded-lg.shadow.mx-auto');
  
      // Wait for elements to be ready
      await textTool.waitFor({ state: 'visible' });
      await canvas.waitFor({ state: 'visible' });
  
      // Perform drag and drop
      await textTool.hover();
      await textTool.dragTo(canvas);
  
      // Wait for element to be added
      await page.waitForTimeout(1000);
  
  
      // Enter template name
      const nameInput = page.getByPlaceholder('Enter template name *');
      await nameInput.clear();
      await nameInput.fill('gittest5');
      
      await page.getByRole('switch').click();

      // Click save button
      await page.getByRole('button', { name: 'Save' }).click();
  
      await page.waitForTimeout(2000);
      await page.goto('https://github.com/Cifuuuu/HTMLMarket/tree/main/templates/gittest5.html');
      await page.waitForTimeout(1000);
      const readOnlyTextArea = page.getByTestId('read-only-cursor-text-area');

      // Check if the element is visible
      await expect(readOnlyTextArea).toBeVisible();


    });
  });




test.describe('Email Sending Confirmation', () => {
    test('complete text editing flow', async ({ page }) => {
      await page.goto('http://localhost:5173/template');
      
      // Click create new template
      await page.locator('text=Create New').click();
  
      // Fill in recipient email
      await page.getByPlaceholder('Enter recipient\'s email').fill('cifuasada79@gmail.com');
  
      // Fill in email subject
      await page.getByPlaceholder('Enter email subject').fill('Playwright Test');
  
      // Click continue to editor button
      await page.getByRole('button', { name: 'Continue to Editor' }).click();
  
      await expect(page).toHaveURL(/.*\/e/);
  
      // Find the text tool and canvas
      const textTool = page.locator('div').filter({ hasText: /^Text$/ }).getByRole('img');
      const canvas = page.locator('.bg-white.rounded-lg.shadow.mx-auto');
  
      // Wait for elements to be ready
      await textTool.waitFor({ state: 'visible' });
      await canvas.waitFor({ state: 'visible' });
  
      // Perform drag and drop
      await textTool.hover();
      await textTool.dragTo(canvas);
  
      // Wait for element to be added
      await page.waitForTimeout(1000);
  
  
      // Enter template name
      const nameInput = page.getByPlaceholder('Enter template name *');
      await nameInput.clear();
      await nameInput.fill('MYO');

      // Click save button
      await page.getByRole('button', { name: 'Send' }).click();
  
      await page.waitForTimeout(2000);

      await expect(page).toHaveURL(/.*\/template/);

    });
  });




