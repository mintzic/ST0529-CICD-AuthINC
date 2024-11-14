// npx playwright codegen demo.http://localhost:5173/home
// change url 
// npx playwright test --ui

import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:5173/home');
  await page.getByRole('button').nth(1).click();
  await page.getByPlaceholder('Type your message...').click();
  await page.getByPlaceholder('Type your message...').fill('byebye');
  await page.getByPlaceholder('Type your message...').press('Enter');
});