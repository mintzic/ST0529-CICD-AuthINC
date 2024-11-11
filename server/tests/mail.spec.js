const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

test.describe('Mail Routes', () => {
  const API_BASE = 'http://localhost:3000/api';
  const testFilePath = path.join(__dirname, 'test-invite-list.xlsx');

  // Verify test file exists before running tests
  test.beforeAll(async () => {
    if (!fs.existsSync(testFilePath)) {
      throw new Error(`Test file missing: ${testFilePath}`);
    }
  });
  
  test('POST /m/i - should handle invite email uploads', async ({ request }) => {
    // Read the Excel file
    const fileBuffer = await fs.promises.readFile(testFilePath);
    
    const response = await request.post(`${API_BASE}/m/i`, {
      multipart: {
        file: {
          name: 'emails.xlsx',
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          buffer: fileBuffer
        }
      }
    });

    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data).toHaveProperty('message');
    
  });

  // Optional: Add error case test
  test('POST /m/i - should handle missing file', async ({ request }) => {
    const response = await request.post(`${API_BASE}/m/i`, {
      multipart: {}
    });

    expect(response.ok()).toBeFalsy();
    expect(response.status()).toBe(400);
  });
});