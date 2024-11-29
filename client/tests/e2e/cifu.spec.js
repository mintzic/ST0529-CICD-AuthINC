import { test, expect } from '@playwright/test';

test.describe('Email Template Designer Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/e');
  });

  const setupTemplate = async (page) => {
    // Enter template name
    await page.fill('input[placeholder="Enter template name *"]', 'Test Template');
    
    // Find and drag the text element (first item in toolbox)
    const textTool = page.locator('.w-16 div[draggable="true"]').first();
    const canvas = page.locator('.email-canvas');
    
    // Perform drag and drop
    await textTool.hover();
    await textTool.dragTo(canvas);
    
    // Wait for the text element to be created and type content
    const textElement = page.locator('[contenteditable="true"]');
    await textElement.waitFor();
    await textElement.click();
    await textElement.fill('This is a test email content');
  };

  test('export template functionality', async ({ page }) => {
    await setupTemplate(page);

    // Setup download listener
    const downloadPromise = page.waitForEvent('download');
    
    // Click export button
    await page.getByRole('button', { name: 'Export' }).click();
    
    // Wait for and verify download
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('Test Template.html');
  });

  test('preview functionality', async ({ page }) => {
    await setupTemplate(page);

    // Click preview button
    await page.getByRole('button', { name: 'Preview' }).click();
    
    // Verify preview modal is visible
    const previewModal = page.locator('.fixed.inset-0');
    await expect(previewModal).toBeVisible();
    
    // Close preview and verify it's gone
    await page.getByRole('button', { name: '×' }).click();
    await expect(previewModal).not.toBeVisible();
  });

  test('continue and save template', async ({ page }) => {
    await setupTemplate(page);

    // Toggle public/private switch
    await page.locator('button[role="switch"]').click();
    
    // Click continue button
    await page.getByRole('button', { name: 'Continue' }).click();
    
    // Wait for the alert dialog
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Template saved successfully');
      await dialog.accept();
    });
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