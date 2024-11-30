import { test, expect } from '@playwright/test';

const mockUser = {
  email: 'test@example.com',
  username: 'test',
  status: 'Active'
};

const mockSites = [
  {
    site_id: 1,
    um_site: {
      site_name: 'Test Site',
      site_description: 'Test Description'
    },
    um_role_permission: {
      um_role: {
        role_name: 'Admin'
      }
    }
  }
];

const mockProfiles = [
  {
    profile_id: 1,
    profile_name: 'Test Profile',
    profile_pin: null
  },
  {
    profile_id: 2,
    profile_name: 'Protected Profile',
    profile_pin: '1234'
  }
];

test.describe('Home Page with Chat Support', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/u/166', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(mockUser)
      });
    });

    await page.route('**/api/sug/cu/**', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(mockSites)
      });
    });

    await page.route('**/api/p/s/**', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(mockProfiles)
      });
    });

    // navigate to home
    await page.goto('http://localhost:5173/home');
  });

  test('should handle chat support socket connection', async ({ page }) => {
    const chatButton = page.locator('.fixed.bottom-4.right-4 button');
    await chatButton.click();
    
    const notification = page.locator('.absolute.bottom-24 p');
    await expect(notification).toBeVisible();
    await expect(notification).toContainText('Connected to support');
    
    // timeout for socket connection
    await expect(notification).not.toBeVisible({ timeout: 4000 });
  });
});