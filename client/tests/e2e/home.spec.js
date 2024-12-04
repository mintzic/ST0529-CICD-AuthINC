import { test, expect } from "@playwright/test";

test.describe("ChatSupport Component", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("chat button is visible and opens chat window", async ({ page }) => {
    const chatButton = page.locator("button:has(svg.lucide-message-circle)");
    await expect(chatButton).toBeVisible();

    await chatButton.click();
    await expect(page.locator('h2:has-text("Chat Support")')).toBeVisible();
  });

  test("chat window can be minimized and maximized", async ({ page }) => {
    await page.locator("button:has(svg.lucide-message-circle)").click();

    await page.waitForSelector(".w-96.bg-white", {
      state: "visible",
      timeout: 5000,
    });

    const minimizeBtn = page.locator(".p-1.hover\\:bg-gray-100 >> nth=0");
    await minimizeBtn.click();

    await expect(
      page.locator(".flex.items-center.space-x-2.px-4.py-2")
    ).toBeVisible();

    await page.locator(".flex.items-center.space-x-2.px-4.py-2").click();
    await expect(page.locator(".w-96.bg-white")).toBeVisible();
  });

  test('can send messages', async ({ page }) => {
    await page.route('**/user/refresh_token', async route => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ access_token: 'mock-token' })
      });
    });
  
    await page.locator('button:has(svg.lucide-message-circle)').click();
    await page.waitForTimeout(1000); 
    
    await page.locator('input[placeholder="Type your message..."]').fill('Hello Support');
    await page.click('button:has(.lucide-send)');
    
    await expect(page.locator('div.bg-blue-500')).toContainText('Hello Support');
  });

  test("closes chat window", async ({ page }) => {
    await page.locator("button:has(svg.lucide-message-circle)").click();

    await page.locator("button:has(svg.lucide-x)").click();

    await expect(page.locator(".w-96.bg-white")).not.toBeVisible();
  });
});
