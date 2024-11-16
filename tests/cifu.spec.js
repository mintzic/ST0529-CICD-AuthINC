import { test, expect } from '@playwright/test';

test.describe('ActivityChart Component', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/activity');
  });


});