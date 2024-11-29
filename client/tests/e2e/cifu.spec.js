import { test, expect } from '@playwright/test';

test.describe('Email Designer Drag and Export', () => {
    test('should drag text element and export', async ({ page }) => {
      await page.goto('http://localhost:5173/e');
  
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

test.describe('Email Designer Initial State', () => {
    test('verify initial designer state', async ({ page }) => {
      // Navigate to email designer
      await page.goto('http://localhost:5173/e');
  
      // Check for empty canvas text
      const dropContent = page.getByText('Drop content here');
      await expect(dropContent).toBeVisible();
  
      // Check required template name message
      const templateRequired = page.getByText('Template name is required');
      await expect(templateRequired).toBeVisible();
    });
  });

  test.describe('Email Designer Input Test', () => {
    test('should display typed template name', async ({ page }) => {
      await page.goto('http://localhost:5173/e');
  
      // Find input and type test name
      const input = page.getByPlaceholder('Enter template name *');
      await input.fill('Test Email');
  
      // Verify the input value
      await expect(input).toHaveValue('Test Email');
    });
  });