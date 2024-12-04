import { test, expect } from "@playwright/test";

test.describe("ClientSideTicket Component", () => {
  test.beforeEach(async ({ page }) => {
    test.setTimeout(60000);

    await page.addInitScript(() => {
      window.mockSocket = {
        listeners: {},
        on(event, callback) {
          this.listeners[event] = this.listeners[event] || [];
          this.listeners[event].push(callback);
        },
        emit(event, data) {
          window.lastEmittedEvent = { event, data };
        },
        triggerEvent(event, data) {
          if (this.listeners[event]) {
            this.listeners[event].forEach((callback) => callback(data));
          }
        },
        connected: true,
        auth: { token: "mock-token" },
      };
      window.io = () => window.mockSocket;
    });

    await page.route("**/user/refresh_token", (route) => {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          access_token: "mock-token",
          expires_in: 3600,
        }),
      });
    });

    await page.goto("/t");
    await page.waitForLoadState("domcontentloaded");
  });

  test("loads and displays ticket interface", async ({ page }) => {
    await page.evaluate(() => {
      window.mockSocket.triggerEvent("connect");
    });

    await expect(
      page.locator('input[placeholder="Search tickets..."]')
    ).toBeVisible({ timeout: 10000 });

    await expect(page.getByRole("button", { name: /All/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Unread/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Resolved/i })).toBeVisible();
  });
});
