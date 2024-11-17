// @ts-check
const { test, expect } = require("@playwright/test");

test("Console login: valid credentials", async ({ page }) => {
  await page.goto("https://console.authinc.site/");

  await page.fill('input[name="email"]', "oakkarphyo7@gmail.com");
  await page.fill(
    'input[name="site_api_key"]',
    "17cebf3307dfa759f15ffc2455bc5085der"
  );
  await page.click("text=Check");
  await page.fill('input[name="password"]', "Password1!");
  await page.click('text="Login"');

  await expect(page).toHaveURL("https://console.authinc.site/home");
});

test("Console login: invalid email or site secret", async ({ page }) => {
  await page.goto("https://console.authinc.site/");

  await page.fill('input[name="email"]', "oakkarphyo7@gmail.com");
  await page.fill('input[name="site_api_key"]', "random");
  await page.click("text=Check");

   await expect(page.locator("text=Invalid")).toBeVisible();
   await expect(page.locator('input[name="password"]')).toBeHidden();
});

test("Console login: invalid password", async ({ page }) => {
  await page.goto("https://console.authinc.site/");

  await page.fill('input[name="email"]', "oakkarphyo7@gmail.com");
  await page.fill(
    'input[name="site_api_key"]',
    "17cebf3307dfa759f15ffc2455bc5085der"
  );
  await page.click("text=Check");
  await page.fill('input[name="password"]', "wrongpassword");
  await page.click('text="Login"');

  await expect(page).toHaveURL("https://console.authinc.site/");
  await expect(page.locator("text=Incorrect password")).toBeVisible();
});
